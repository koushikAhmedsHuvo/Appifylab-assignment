import { useState } from "react";
import type { FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import {
  getAuthApiErrorMessage,
  useRegisterMutation,
} from "../services/auth.api";

export function RegisterForm() {
  const navigate = useNavigate();
  const [register, { isLoading }] = useRegisterMutation();
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [repeatPassword, setRepeatPassword] = useState("");
  const [agreeToTerms, setAgreeToTerms] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [termsError, setTermsError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (isLoading) {
      return;
    }

    if (password !== repeatPassword) {
      setErrorMessage("Passwords do not match");
      return;
    }

    if (!agreeToTerms) {
      setTermsError("Please agree to terms & conditions.");
      return;
    }

    setErrorMessage(null);
    setTermsError(null);

    try {
      await register({
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        email: email.trim(),
        password,
      }).unwrap();

      navigate("/login");
    } catch (error) {
      setErrorMessage(getAuthApiErrorMessage(error));
    }
  }

  return (
    <form className="_social_registration_form" onSubmit={handleSubmit}>
      <div className="row">
        <div className="col-xl-12 col-lg-12 col-md-12 col-sm-12">
          <div className="_social_registration_form_input _mar_b14">
            <label className="_social_registration_label _mar_b8">First Name</label>
            <input
              type="text"
              className="form-control _social_registration_input"
              value={firstName}
              onChange={(event) => setFirstName(event.target.value)}
              maxLength={100}
              required
            />
          </div>
        </div>

        <div className="col-xl-12 col-lg-12 col-md-12 col-sm-12">
          <div className="_social_registration_form_input _mar_b14">
            <label className="_social_registration_label _mar_b8">Last Name</label>
            <input
              type="text"
              className="form-control _social_registration_input"
              value={lastName}
              onChange={(event) => setLastName(event.target.value)}
              maxLength={100}
              required
            />
          </div>
        </div>

        <div className="col-xl-12 col-lg-12 col-md-12 col-sm-12">
          <div className="_social_registration_form_input _mar_b14">
            <label className="_social_registration_label _mar_b8">Email</label>
            <input
              type="email"
              className="form-control _social_registration_input"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
          </div>
        </div>

        <div className="col-xl-12 col-lg-12 col-md-12 col-sm-12">
          <div className="_social_registration_form_input _mar_b14">
            <label className="_social_registration_label _mar_b8">
              Password
            </label>
            <input
              type="password"
              className="form-control _social_registration_input"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              minLength={8}
              required
            />
          </div>
        </div>

        <div className="col-xl-12 col-lg-12 col-md-12 col-sm-12">
          <div className="_social_registration_form_input _mar_b14">
            <label className="_social_registration_label _mar_b8">
              Repeat Password
            </label>
            <input
              type="password"
              className="form-control _social_registration_input"
              value={repeatPassword}
              onChange={(event) => setRepeatPassword(event.target.value)}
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
        <div className="col-lg-12 col-xl-12 col-md-12 col-sm-12">
          <div className="form-check _social_registration_form_check">
            <input
              className="form-check-input _social_registration_form_check_input"
              type="radio"
              name="registerTerms"
              id="registerAgree"
              checked={agreeToTerms}
              onChange={(event) => {
                setAgreeToTerms(event.target.checked);
                if (event.target.checked) {
                  setTermsError(null);
                }
              }}
            />
            <label
              className="form-check-label _social_registration_form_check_label"
              htmlFor="registerAgree"
            >
              I agree to terms & conditions
            </label>
          </div>
          {termsError ? <p className="text-danger _mar_t8 _mar_b0">{termsError}</p> : null}
        </div>
      </div>

      <div className="row">
        <div className="col-lg-12 col-md-12 col-xl-12 col-sm-12">
          <div className="_social_registration_form_btn _mar_t40 _mar_b60">
            <button
              type="submit"
              className="_social_registration_form_btn_link _btn1"
              disabled={isLoading}
            >
              {isLoading ? "Creating account..." : "Register now"}
            </button>
          </div>
        </div>
      </div>
    </form>
  );
}
