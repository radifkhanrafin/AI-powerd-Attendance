const sizeClasses = {
  sm: 'h-8 w-8',
  md: 'h-12 w-12',
} as const

interface LoadingSpinnerProps {
  size?: keyof typeof sizeClasses
  className?: string
}

export default function LoadingSpinner({
  size = 'md',
  className = '',
}: LoadingSpinnerProps) {
  return (
    <div
      className={`animate-spin rounded-full border-b-2 border-indigo-600 ${sizeClasses[size]} ${className}`}
    />
  )
}
