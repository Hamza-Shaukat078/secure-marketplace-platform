import React from 'react'
import { useForm } from 'react-hook-form'
import { Link, useNavigate } from 'react-router-dom'
import { Button } from '../components/ui/Button'
import { Card, CardBody, CardHeader } from '../components/ui/Card'
import { Input } from '../components/ui/Input'
import { Select } from '../components/ui/Select'
import { useAuthStore, type UserRole } from '../store/authStore'

type FormValues = {
  email: string
  password: string
  role: UserRole
}

export default function Register() {
  const navigate = useNavigate()
  const { register: doRegister, loading } = useAuthStore((s) => ({
    register: s.register,
    loading: s.loading,
  }))
  const [showPassword, setShowPassword] = React.useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({
    defaultValues: { email: '', password: '', role: 'BUYER' },
  })

  const onSubmit = async (values: FormValues) => {
    const ok = await doRegister(values)
    if (ok) navigate('/dashboard')
  }

  return (
    <Card>
      <CardHeader>
        <div className="text-lg font-semibold">Create account</div>
        <div className="mt-1 text-sm text-subtle">Pick a role to see tailored dashboards.</div>
      </CardHeader>
      <CardBody>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <div>
            <label className="label" htmlFor="email">
              Email
            </label>
            <Input
              id="email"
              type="email"
              autoComplete="email"
              placeholder="name@domain.com"
              {...register('email', { required: 'Email is required' })}
            />
            {errors.email ? <div className="error">{errors.email.message}</div> : null}
          </div>

          <div>
            <label className="label" htmlFor="role">
              Role
            </label>
            <Select id="role" {...register('role', { required: 'Role is required' })}>
              <option value="BUYER">BUYER</option>
              <option value="SELLER">SELLER</option>
              <option value="ADMIN">ADMIN</option>
            </Select>
            <div className="help">Admin has visibility across orders; sellers see operational views.</div>
          </div>

          <div>
            <label className="label" htmlFor="password">
              Password
            </label>
            <div className="flex gap-2">
              <Input
                id="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                placeholder="At least 8 characters"
                {...register('password', {
                  required: 'Password is required',
                  minLength: { value: 8, message: 'Minimum 8 characters' },
                })}
              />
              <Button
                type="button"
                variant="secondary"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? 'Hide' : 'Show'}
              </Button>
            </div>
            {errors.password ? <div className="error">{errors.password.message}</div> : null}
          </div>

          <Button type="submit" disabled={loading} className="w-full">
            {loading ? 'Creating…' : 'Create account'}
          </Button>

          <div className="text-center text-sm text-subtle">
            Already have an account?{' '}
            <Link className="text-primary hover:opacity-90" to="/login">
              Sign in
            </Link>
          </div>
        </form>
      </CardBody>
    </Card>
  )
}
