import toast from 'react-hot-toast'

// Toast configuration
export const toastConfig = {
  duration: 3000,
  position: 'top-right',
  style: {
    borderRadius: '8px',
    background: '#fff',
    color: '#333',
  },
  success: {
    iconTheme: {
      primary: '#10B981',
      secondary: '#fff',
    },
  },
  error: {
    iconTheme: {
      primary: '#EF4444',
      secondary: '#fff',
    },
  },
}

// CUSTOM TOAST FUNCTIONS WITH CONSISTENT STYLING.
export const showSuccess = (message: string): void => {
  toast.success(message, toastConfig)
}

export const showError = (message: string): void => {
  toast.error(message, toastConfig)
}

export const showLoading = (message: string): string => {
  return toast.loading(message, toastConfig)
}

export const dismissToast = (toastId: string): void => {
  toast.dismiss(toastId)
}

export const dismissAllToasts = (): void => {
  toast.dismiss()
}

export default toast
