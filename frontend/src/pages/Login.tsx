import React from 'react'
import { useForm } from 'react-hook-form'
import { Link, useNavigate } from 'react-router-dom'
import { useAuthStore } from '../store/authStore'
import {
  EnvelopeIcon,
  LockClosedIcon,
  EyeIcon,
  EyeSlashIcon,
  ChatBubbleLeftRightIcon,
} from '@heroicons/react/24/outline'

type FormValues = {
  email: string
  password: string
}

export default function Login() {
  const navigate = useNavigate()
  const { login, loading } = useAuthStore((s) => ({ login: s.login, loading: s.loading }))
  const [showPassword, setShowPassword] = React.useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({
    defaultValues: { email: '', password: '' },
  })

  const onSubmit = async (values: FormValues) => {
    const ok = await login(values)
    if (ok) navigate('/dashboard')
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center relative overflow-hidden px-4">
      {/* Cloudy gradient background */}
      <div
        className="absolute inset-0 -z-10"
        style={{
          background:
            'linear-gradient(180deg, #e0f2fe 0%, #bae6fd 30%, #7dd3fc 60%, #38bdf8 100%)',
        }}
      />
      {/* Soft cloud-like blurs */}
      <div className="absolute top-10 left-1/4 w-96 h-96 bg-white/60 rounded-full blur-3xl -z-10" />
      <div className="absolute top-40 right-1/4 w-80 h-80 bg-white/50 rounded-full blur-3xl -z-10" />
      <div className="absolute bottom-20 left-1/3 w-72 h-72 bg-white/40 rounded-full blur-3xl -z-10" />

      {/* Brand logo top-left */}
      <div className="absolute top-6 left-6 flex items-center gap-2 select-none">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-sky-500 to-blue-600 flex items-center justify-center text-white font-bold text-sm shadow">
          M
        </div>
        <span className="text-slate-800 font-semibold text-lg tracking-tight">Marketplace</span>
      </div>

      {/* Glassmorphic card */}
      <div className="w-full max-w-md bg-white/70 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/40 p-8 sm:p-10">
        {/* Icon */}
        <div className="flex justify-center mb-6">
          <div className="w-14 h-14 rounded-2xl bg-slate-100 flex items-center justify-center shadow-inner">
            <ChatBubbleLeftRightIcon className="w-7 h-7 text-slate-700" />
          </div>
        </div>

        {/* Heading */}
        <h1 className="text-2xl font-semibold text-slate-900 text-center">Sign in with email</h1>
        <p className="mt-2 text-sm text-slate-500 text-center max-w-xs mx-auto">
          Access your secure marketplace account. All sessions are protected with JWT.
        </p>

        {/* Form */}
        <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-5" noValidate>
          {/* Email */}
          <div className="relative">
            <EnvelopeIcon className="w-5 h-5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="email"
              type="email"
              autoComplete="email"
              placeholder="Email"
              className={`w-full pl-11 pr-4 py-3 rounded-xl border bg-white/80 text-slate-900 placeholder-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-sky-400 focus:border-transparent transition ${
                errors.email ? 'border-red-400' : 'border-slate-200'
              }`}
              {...register('email', { required: 'Email is required' })}
            />
            {errors.email && (
              <span className="text-xs text-red-500 mt-1 block">{errors.email.message}</span>
            )}
          </div>

          {/* Password */}
          <div className="relative">
            <LockClosedIcon className="w-5 h-5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              placeholder="Password"
              className={`w-full pl-11 pr-11 py-3 rounded-xl border bg-white/80 text-slate-900 placeholder-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-sky-400 focus:border-transparent transition ${
                errors.password ? 'border-red-400' : 'border-slate-200'
              }`}
              {...register('password', { required: 'Password is required' })}
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 focus:outline-none"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <EyeSlashIcon className="w-5 h-5" /> : <EyeIcon className="w-5 h-5" />}
            </button>
            {errors.password && (
              <span className="text-xs text-red-500 mt-1 block">{errors.password.message}</span>
            )}
          </div>

          {/* Forgot password */}
          <div className="text-right">
            <Link
              to="/forgot-password"
              className="text-sm text-slate-500 hover:text-sky-600 transition"
            >
              Forgot password?
            </Link>
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-medium text-sm shadow-lg hover:shadow-xl focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-slate-800 transition disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {loading ? 'Signing in…' : 'Get Started'}
          </button>
        </form>

        {/* Divider */}
        <div className="flex items-center gap-3 my-6">
          <div className="flex-1 h-px bg-slate-200" />
          <span className="text-xs text-slate-400">Or sign in with</span>
          <div className="flex-1 h-px bg-slate-200" />
        </div>

        {/* Social buttons */}
        <div className="flex justify-center gap-4">
          <button
            type="button"
            className="w-12 h-12 rounded-full border border-slate-200 bg-white flex items-center justify-center hover:bg-slate-50 hover:border-slate-300 transition shadow-sm"
            aria-label="Sign in with Google"
          >
            {/* Google icon */}
            <svg className="w-5 h-5" viewBox="0 0 24 24">
              <path
                fill="#EA4335"
                d="M5.27 9.76A7.08 7.08 0 0 1 12 5c1.62 0 3.09.55 4.24 1.46l3.16-3.16A11.94 11.94 0 0 0 12 0 12 12 0 0 0 1.24 6.65l4.03 3.11z"
              />
              <path
                fill="#34A853"
                d="M16.04 18.01A7.08 7.08 0 0 1 12 19a7.08 7.08 0 0 1-6.73-4.76l-4.03 3.11A12 12 0 0 0 12 24c3.11 0 5.93-1.16 8.08-3.08l-4.04-2.91z"
              />
              <path
                fill="#4A90E2"
                d="M20.08 20.92A11.95 11.95 0 0 0 24 12c0-.79-.08-1.57-.21-2.32H12v4.64h6.73a5.77 5.77 0 0 1-2.49 3.77l4.04 2.83z"
              />
              <path
                fill="#FBBC05"
                d="M5.27 14.24A7.15 7.15 0 0 1 4.92 12c0-.79.13-1.55.35-2.24L1.24 6.65A12 12 0 0 0 0 12c0 1.93.45 3.75 1.24 5.35l4.03-3.11z"
              />
            </svg>
          </button>
          <button
            type="button"
            className="w-12 h-12 rounded-full border border-slate-200 bg-white flex items-center justify-center hover:bg-slate-50 hover:border-slate-300 transition shadow-sm"
            aria-label="Sign in with Facebook"
          >
            {/* Facebook icon */}
            <svg className="w-5 h-5" viewBox="0 0 24 24" fill="#1877F2">
              <path d="M24 12.07C24 5.41 18.63 0 12 0S0 5.41 0 12.07c0 6.02 4.39 11.01 10.13 11.93v-8.44H7.08v-3.49h3.05V9.41c0-3.02 1.79-4.69 4.54-4.69 1.31 0 2.69.24 2.69.24v2.97h-1.52c-1.5 0-1.96.93-1.96 1.89v2.26h3.33l-.53 3.49h-2.8v8.44C19.61 23.08 24 18.09 24 12.07z" />
            </svg>
          </button>
          <button
            type="button"
            className="w-12 h-12 rounded-full border border-slate-200 bg-white flex items-center justify-center hover:bg-slate-50 hover:border-slate-300 transition shadow-sm"
            aria-label="Sign in with Apple"
          >
            {/* Apple icon */}
            <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
              <path d="M17.05 20.28c-.98.95-2.05.79-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.79 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z" />
            </svg>
          </button>
        </div>

        {/* Register link */}
        <p className="mt-8 text-center text-sm text-slate-500">
          New here?{' '}
          <Link to="/register" className="font-medium text-sky-600 hover:text-sky-700 transition">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  )
}
