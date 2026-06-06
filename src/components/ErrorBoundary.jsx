import { Component } from 'react'
import { Link } from 'react-router-dom'

/** Catches render errors and shows a fallback UI */
class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false, error: null }
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error }
  }

  componentDidCatch(error, info) {
    console.error('ErrorBoundary caught:', error, info)
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-[60vh] flex flex-col items-center justify-center px-4 text-center">
          <h1 className="font-display text-3xl font-semibold mb-3">Something went wrong</h1>
          <p className="text-neutral-500 dark:text-neutral-400 mb-8 max-w-md">
            We encountered an unexpected error. Please try refreshing the page.
          </p>
          <Link
            to="/"
            className="px-6 py-3 bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 rounded-full text-sm font-medium hover:opacity-90 transition-opacity"
          >
            Back to Home
          </Link>
        </div>
      )
    }
    return this.props.children
  }
}

export default ErrorBoundary
