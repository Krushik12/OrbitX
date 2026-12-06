import React from 'react';
import { Link } from 'react-router-dom';
import Button from '../../components/common/Button';
import { HiHome } from 'react-icons/hi';

const NotFoundPage = () => {
  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center text-center px-4 py-16">
      <span className="text-8xl font-black text-primary-600 dark:text-primary-400">404</span>
      <h1 className="mt-4 text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
        Page Not Found
      </h1>
      <p className="mt-2 text-base text-slate-500 dark:text-slate-400 max-w-md">
        The page you are trying to visit does not exist or has been moved.
      </p>
      <div className="mt-8">
        <Link to="/">
          <Button variant="primary" size="lg" icon={HiHome}>
            Back to Home
          </Button>
        </Link>
      </div>
    </div>
  );
};

export default NotFoundPage;
