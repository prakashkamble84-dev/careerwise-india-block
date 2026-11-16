import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/layouts/RootLayout';
import ApperIcon from '@/components/ApperIcon';
import AuthLayout from './AuthLayout';

export default function AccessDenied() {
  const { user, isAuthenticated } = useAuth();

  return (
    <AuthLayout
      title="Access Denied"
      icon="ShieldOff"
    >
      <div className="text-center space-y-5">
        <p className="text-sm text-muted-foreground">
          {isAuthenticated
            ? `Your ${user?.profileLabel || 'current'} account doesn't have permission to access this page.`
            : 'You need to sign in to access this page.'}
        </p>
        {!isAuthenticated && (
          <Button asChild className="h-9">
            <Link to="/login">
              <ApperIcon name="LogIn" size={16} />
              Sign in
            </Link>
          </Button>
        )}
        {isAuthenticated && (
          <Button asChild className="h-9">
            <Link to="/">
              <ApperIcon name="Home" size={16} />
              Go home
            </Link>
          </Button>
        )}
      </div>
    </AuthLayout>
  );
}
