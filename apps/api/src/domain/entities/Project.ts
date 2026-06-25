import { randomUUID } from 'crypto'

export type ProjectStatus = 'active' | 'paused' | 'completed' | 'archived'

export interface ProjectProps {
  id: string
  name: string
  description?: string
  status: ProjectStatus
  ownerId: string
  memberIds: string[]
  createdAt: Date
  updatedAt: Date
}

export class Project {
  private constructor(private props: ProjectProps) {}

  static create(input: {
    name: string
    description?: string
    ownerId: string
  }): Project {
    if (!input.name || input.name.trim().length === 0) {
      throw new Error('Project name is required')
    }

    return new Project({
      id: randomUUID(),
      name: input.name.trim(),
      description: input.description,
      status: 'active',
      ownerId: input.ownerId,
      memberIds: [input.ownerId],
      createdAt: new Date(),
      updatedAt: new Date(),
    })
  }

  static restore(props: ProjectProps): Project {
    return new Project(props)
  }

  addMember(userId: string): void {
    if (this.props.memberIds.includes(userId)) {
      throw new Error('User is already a member')
    }
    this.props.memberIds.push(userId)
    this.props.updatedAt = new Date()
  }

  hasAccess(userId: string): boolean {
    return this.props.memberIds.includes(userId)
  }

  isOwner(userId: string): boolean {
    return this.props.ownerId === userId
  }

  get id() { return this.props.id }
  get name() { return this.props.name }
  get description() { return this.props.description }
  get status() { return this.props.status }
  get ownerId() { return this.props.ownerId }
  get memberIds() { return this.props.memberIds }
  get createdAt() { return this.props.createdAt }
  get updatedAt() { return this.props.updatedAt }

  toJSON(): ProjectProps {
    return { ...this.props }
  }
}
