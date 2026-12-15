import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#0b0e11] px-4 text-center">
      <p className="font-num text-6xl font-bold text-[#FCD535]">404</p>
      <h1 className="mt-3 text-2xl font-bold text-white">Page Not Found</h1>
      <p className="mt-2 max-w-sm text-sm text-[#929aa5]">
        The page you requested does not exist or has been moved.
      </p>
      <Link
        to="/dashboard"
        className="mt-6 inline-flex min-h-[40px] items-center rounded-md bg-[#FCD535] px-5 text-sm font-semibold text-[#181a20] hover:bg-[#f0b90b]"
      >
        Go to Dashboard
      </Link>
    </div>
  );
}
