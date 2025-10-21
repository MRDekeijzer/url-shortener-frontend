import { useId, useState } from 'react'
import type { FormEvent, ReactElement } from 'react'
import { Button } from './Button'
import { Input } from './Input'

interface AuthFormProps {
  onSubmit: (username: string, password: string) => void
  defaultUsername?: string
}

const AuthForm = ({ onSubmit, defaultUsername = '' }: AuthFormProps): ReactElement => {
  const usernameId = useId()
  const passwordId = useId()
  const [username, setUsername] = useState<string>(defaultUsername)
  const [password, setPassword] = useState<string>('')
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault()

    const trimmedUsername = username.trim()
    if (!trimmedUsername || !password) {
      setError('Enter both a username and password to continue.')
      return
    }

    setError(null)
    onSubmit(trimmedUsername, password)
    setPassword('')
  }

  return (
    <form className="space-y-4" onSubmit={handleSubmit} noValidate>
      <div className="space-y-2">
        <label className="text-sm font-medium text-brand-amber/90" htmlFor={usernameId}>
          Username
        </label>
        <Input
          id={usernameId}
          value={username}
          onChange={(event) => setUsername(event.target.value)}
          placeholder="hamster.crew"
          autoComplete="username"
          hasError={Boolean(error && !username.trim())}
          aria-describedby={error ? `${usernameId}-error` : undefined}
          maxLength={150}
        />
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium text-brand-amber/90" htmlFor={passwordId}>
          Password
        </label>
        <Input
          id={passwordId}
          type="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          placeholder="••••••••"
          autoComplete="current-password"
          hasError={Boolean(error && !password)}
          aria-describedby={error ? `${usernameId}-error` : undefined}
        />
      </div>

      {error ? (
        <p id={`${usernameId}-error`} className="text-sm text-brand-clay">
          {error}
        </p>
      ) : null}

      <Button type="submit" size="lg" className="w-full sm:w-auto">
        Save credentials
      </Button>
    </form>
  )
}

export { AuthForm }
