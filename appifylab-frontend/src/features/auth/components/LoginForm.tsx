import { useState } from 'react'
import type { FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { getAuthApiErrorMessage, useLoginMutation } from '../services/auth.api'
import { saveAuthSession } from '../services/auth.service'

export function LoginForm() {
  const navigate = useNavigate()
  const [login, { isLoading }] = useLoginMutation()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [rememberMe, setRememberMe] = useState(true)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (isLoading) {
      return
    }

    setErrorMessage(null)

    try {
      const response = await login({
        email: email.trim(),
        password,
      }).unwrap()

      saveAuthSession(response)
      navigate('/feed')
    } catch (error) {
      setErrorMessage(getAuthApiErrorMessage(error))
    }
  }

  return (
    <form className="_social_login_form" onSubmit={handleSubmit}>
      <div className="row">
        <div className="col-xl-12 col-lg-12 col-md-12 col-sm-12">
          <div className="_social_login_form_input _mar_b14">
            <label className="_social_login_label _mar_b8">Email</label>
            <input
              type="email"
              className="form-control _social_login_input"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
          </div>
        </div>

        <div className="col-xl-12 col-lg-12 col-md-12 col-sm-12">
          <div className="_social_login_form_input _mar_b14">
            <label className="_social_login_label _mar_b8">Password</label>
            <input
              type="password"
              className="form-control _social_login_input"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              minLength={8}
              required
            />
          </div>
        </div>
      </div>

      {errorMessage ? (
        <div className="row">
          <div className="col-xl-12 col-lg-12 col-md-12 col-sm-12">
            <p className="text-danger _mar_b14">{errorMessage}</p>
          </div>
        </div>
      ) : null}

      <div className="row">
        <div className="col-lg-6 col-xl-6 col-md-6 col-sm-12">
          <div className="form-check _social_login_form_check">
            <input
              className="form-check-input _social_login_form_check_input"
              type="checkbox"
              id="loginRemember"
              checked={rememberMe}
              onChange={(event) => setRememberMe(event.target.checked)}
            />
            <label
              className="form-check-label _social_login_form_check_label"
              htmlFor="loginRemember"
            >
              Remember me
            </label>
          </div>
        </div>

        <div className="col-lg-6 col-xl-6 col-md-6 col-sm-12">
          <div className="_social_login_form_left">
            <p className="_social_login_form_left_para">Forgot password?</p>
          </div>
        </div>
      </div>

      <div className="row">
        <div className="col-lg-12 col-md-12 col-xl-12 col-sm-12">
          <div className="_social_login_form_btn _mar_t40 _mar_b60">
            <button
              type="submit"
              className="_social_login_form_btn_link _btn1"
              disabled={isLoading}
            >
              {isLoading ? 'Logging in...' : 'Login now'}
            </button>
          </div>
        </div>
      </div>
    </form>
  )
}