import { configureStore } from '@reduxjs/toolkit'
import { authApi } from '../features/auth/services/auth.api'
import { postApi } from '../features/post/services/post.api'

export const store = configureStore({
	reducer: {
		[authApi.reducerPath]: authApi.reducer,
		[postApi.reducerPath]: postApi.reducer,
	},
	middleware: (getDefaultMiddleware) =>
		getDefaultMiddleware().concat(authApi.middleware, postApi.middleware),
})

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
