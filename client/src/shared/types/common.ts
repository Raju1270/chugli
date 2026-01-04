/**
 * SHARED UTILITY TYPES FOR DOMAIN MODELS.
 * THESE ARE FOUNDATIONAL TYPES USED ACROSS THE APPLICATION.
 */

export type EntityId = string
export type Timestamp = number // UNIX TIMESTAMP IN MS.
export type ISO8601 = string

export type LoadingState = 'idle' | 'loading' | 'success' | 'error'

export type ConnectionState = 
  | 'disconnected' 
  | 'connecting' 
  | 'connected' 
  | 'reconnecting' 
  | 'failed'

/**
 * PAGINATION METADATA FOR LIST QUERIES.
 */
export interface PaginationMeta {
  page: number
  pageSize: number
  total: number
  hasMore: boolean
}

/**
 * GENERIC ERROR SHAPE FOR CONSISTENT ERROR HANDLING.
 */
export interface AppError {
  code: string
  message: string
  details?: Record<string, unknown>
  timestamp: Timestamp
}

/**
 * PRESENCE STATUS FOR USER AVAILABILITY.
 */
export type PresenceStatus = 
  | 'online' 
  | 'away' 
  | 'busy' 
  | 'offline'

/**
 * FILE UPLOAD PROGRESS TRACKING.
 */
export interface UploadProgress {
  loaded: number
  total: number
  percentage: number
}
