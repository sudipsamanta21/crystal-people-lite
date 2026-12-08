import { Link } from 'react-router-dom'

const NotFound = () => {
    return (
        <div className="flex min-h-screen flex-col items-center justify-center">
            <h1 className="text-6xl font-bold text-indigo-600">404</h1>
            <p className="mb-5 mt-3 text-slate-500">Page not found</p>
            <Link
                to="/"
                className="rounded-lg bg-indigo-600 px-5 py-3 text-white"
            >
                Go Home
            </Link>
        </div>
    )
}

export default NotFound