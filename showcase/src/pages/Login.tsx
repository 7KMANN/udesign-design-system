import { useState } from 'react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Field, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Lockup } from '@/components/ui/lockup';

// Form and focus, from registry parts (W2-35, Δ-117; it was a showcase imitation until wave 2,
// Δ-91): Card, Field, Input, Checkbox, Alert and Button, as a product would build a sign-in.
export function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setMessage(email && password ? 'Form state is valid.' : 'Enter an email and password.');
  };

  const valid = message === 'Form state is valid.';
  const invalid = Boolean(message) && !valid;

  return (
    <div className="form-preview">
      <Card className="login-card">
        <CardHeader>
          <Lockup variant="mark" title="" className="h-8 w-auto self-start" />
          <p className="preview-kicker">Secure workspace</p>
          {/* The page's one h1, in CardTitle's look: CardTitle's `as` stops at h2. */}
          <h1 className="[font-family:var(--font-display)] text-[length:var(--text-h3)] font-[number:var(--fw-heading,600)] leading-none">
            Sign in to UDesign
          </h1>
          <CardDescription>Inspect field labels, keyboard focus, validation, and mobile dialog sizing.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="grid gap-4" noValidate>
            <Field>
              <FieldLabel htmlFor="login-email">Email address</FieldLabel>
              <Input
                id="login-email"
                type="email"
                autoComplete="email"
                placeholder="name@udesign.com"
                aria-describedby={invalid ? 'login-error' : undefined}
                aria-invalid={invalid || undefined}
                value={email}
                onChange={(event) => setEmail(event.target.value)}
              />
            </Field>

            <Field>
              <FieldLabel htmlFor="login-password">Password</FieldLabel>
              <Input
                id="login-password"
                type="password"
                autoComplete="current-password"
                placeholder="Enter your password"
                aria-describedby={invalid ? 'login-error' : undefined}
                aria-invalid={invalid || undefined}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
              />
            </Field>

            <label className="flex min-h-[var(--touch-target-min)] items-center gap-2">
              <Checkbox />
              <span>Keep this device signed in</span>
            </label>

            {message && (
              <Alert
                id={invalid ? 'login-error' : undefined}
                tone={valid ? 'success' : 'danger'}
                icon
                live={invalid ? 'assertive' : 'polite'}
              >
                <AlertDescription>{message}</AlertDescription>
              </Alert>
            )}

            <Button type="submit">Sign in</Button>
            <Button variant="secondary" disabled>Single sign-on unavailable</Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
