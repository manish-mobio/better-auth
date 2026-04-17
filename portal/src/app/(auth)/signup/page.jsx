'use client';

import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { authClient } from '../../../lib/auth-client';
import { FormField } from '../../../components/FormField';
import { PasswordInput } from '../../../components/PasswordInput';
import { getFriendlyAuthError } from '../../../lib/auth-errors';

const schema = z
  .object({
    name: z.string().transform((v) => v.trim()),
    email: z.string().transform((v) => v.trim()),
    password: z.string().transform((v) => v.trim()),
    confirmPassword: z.string().transform((v) => v.trim()),
  })
  .superRefine((v, ctx) => {
    const { name, email, password, confirmPassword } = v;

    if (!name) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['name'],
        message: 'Please enter name',
      });
    } else if (name.length < 2) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['name'],
        message: 'Name must be at least 2 characters.',
      });
    }

    if (!email) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['email'],
        message: 'Please enter email',
      });
    } else {
      const ok = z.string().email().safeParse(email).success;
      if (!ok) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['email'],
          message: 'Please enter a valid email address',
        });
      }
    }

    if (!password) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['password'],
        message: 'Password is too short',
      });
    } else if (password.length < 8) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['password'],
        message: 'Password is too short',
      });
    }

    if (!confirmPassword || (password && confirmPassword && password !== confirmPassword)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['confirmPassword'],
        message: 'Passwords do not match',
      });
    }
  });

export default function SignupPage() {
  const router = useRouter();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    setError,
    clearErrors,
    watch,
  } = useForm({
    resolver: zodResolver(schema),
    mode: 'onBlur',
    reValidateMode: 'onChange',
    defaultValues: {
      name: '',
      email: '',
      password: '',
      confirmPassword: '',
    },
  });

  const nameValue = watch('name');
  const emailValue = watch('email');
  const passwordValue = watch('password');
  const confirmPasswordValue = watch('confirmPassword');

  const hasRequiredValues =
    Boolean(nameValue?.trim()) && Boolean(emailValue?.trim()) && Boolean(passwordValue?.trim()) && Boolean(confirmPasswordValue?.trim());
  const hasClientErrors = Boolean(errors.name?.message || errors.email?.message || errors.password?.message || errors.confirmPassword?.message || errors.root?.message);

  const onSubmit = async (values) => {
    const origin = typeof window !== 'undefined' ? window.location.origin : '';
    if (!values.name || !values.email || !values.password || !values.confirmPassword) return;
    clearErrors();
    try {
      const { error } = await authClient.signUp.email(
        {
          name: values.name,
          email: values.email,
          password: values.password,
          callbackURL: `${origin}/dashboard`,
        },
        {
          onSuccess: () => router.push('/dashboard'),
          onError: (ctx) => {
            const friendly = getFriendlyAuthError(ctx?.error);
            setError((friendly.field || 'root'), { type: 'server', message: friendly.message });
          },
        },
      );

      if (error) {
        const friendly = getFriendlyAuthError(error);
        setError((friendly.field || 'root'), { type: 'server', message: friendly.message });
      }
    } catch (e) {
      const friendly = getFriendlyAuthError(e);
      setError((friendly.field || 'root'), { type: 'server', message: friendly.message });
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-brand">Better Auth</div>
        <h1 className="auth-title">Create account</h1>
        <p className="auth-sub">Sign up with email and password.</p>

        <form className="form-stack" style={{ marginTop: 24 }} onSubmit={handleSubmit(onSubmit)}>
          <FormField label="Name" error={errors.name?.message}>
            <input
              {...register('name')}
              placeholder="Jane Doe"
              autoComplete="name"
              aria-invalid={!!errors.name?.message}
            />
          </FormField>

          <FormField label="Email" error={errors.email?.message}>
            <input
              {...register('email')}
              type="email"
              placeholder="you@company.com"
              autoComplete="email"
              aria-invalid={!!errors.email?.message}
            />
          </FormField>

          <PasswordInput
            label="Password"
            error={errors.password?.message}
            registerProps={register('password')}
            autoComplete="new-password"
          />

          <PasswordInput
            label="Confirm password"
            error={errors.confirmPassword?.message}
            registerProps={register('confirmPassword')}
            autoComplete="new-password"
          />

          {errors.root?.message ? <div className="form-error">{errors.root.message}</div> : null}

          <button type="submit" className="btn btn-primary" disabled={isSubmitting || hasClientErrors || !hasRequiredValues}>
            {isSubmitting ? 'Creating…' : 'Create account'}
          </button>
        </form>

        <p className="auth-footer">
          Already have an account? <a href="/login">Sign in</a>
        </p>
      </div>
    </div>
  );
}
