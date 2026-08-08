import LoginForm from "../components/LoginForm";
import ImageSlider from "../components/ImageSlider";
import "../styles/login.css";

export default function Login() {
  return (
    <div className="login-page">

      <div className="login-container">

        <div className="login-left">
          <LoginForm />
        </div>

        <div className="login-right">
          <ImageSlider />
        </div>

      </div>

    </div>
  );
}