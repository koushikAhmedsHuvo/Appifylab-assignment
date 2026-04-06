import type { User } from './user.types'

export interface Post {
  id: string
  author: User
  title: string
  content: string
  createdAt: string
}
