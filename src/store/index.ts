import { configureStore, combineReducers } from '@reduxjs/toolkit'
import { persistStore, persistReducer, FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER } from 'redux-persist'

// Custom localStorage storage compatible with Vite/ESM
const storage = {
  getItem: (key: string) => Promise.resolve(localStorage.getItem(key)),
  setItem: (key: string, value: string) => Promise.resolve(localStorage.setItem(key, value)),
  removeItem: (key: string) => Promise.resolve(localStorage.removeItem(key)),
}

import authReducer from './slices/authSlice'
import customerReducer from './slices/customerSlice'
import staffReducer from './slices/staffSlice'
import paymentReducer from './slices/paymentSlice'
import inventoryReducer from './slices/inventorySlice'
import roleReducer from './slices/roleSlice'
import uiReducer from './slices/uiSlice'
import washJobReducer from './slices/washJobSlice'

const persistConfig = {
  key: 'carwash-crm',
  storage,
  whitelist: ['auth', 'customers', 'staff', 'payments', 'inventory', 'roles', 'washJobs'],
}

const rootReducer = combineReducers({
  auth: authReducer,
  customers: customerReducer,
  staff: staffReducer,
  payments: paymentReducer,
  inventory: inventoryReducer,
  roles: roleReducer,
  ui: uiReducer,
  washJobs: washJobReducer,
})

const persistedReducer = persistReducer(persistConfig, rootReducer)

export const store = configureStore({
  reducer: persistedReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
      },
    }),
})

export const persistor = persistStore(store)

export type RootState = ReturnType<typeof rootReducer>
export type AppDispatch = typeof store.dispatch
