interface UserPayload {
  id: number
  email: string
  iat?: number
  exp?: number
}

type Variables = {
  user: UserPayload
}