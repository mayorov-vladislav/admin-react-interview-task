// routes.ts
import { index, rootRoute, route } from '@tanstack/virtual-file-routes'

export const routes = rootRoute('./__root.tsx', [
  index('./Dashboard/Dashboard.tsx'),
  route('/users', [route('/list', './users/UsersList/UsersList.tsx')]),
])
