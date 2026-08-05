import { useEffect, useState, type JSX, type SubmitEvent } from "react";
import Mail from "../../assets/mail";
import Lock from "../../assets/lock";
import Button from "../../components/UI/Button";
import { Link, useNavigate } from "react-router-dom";

const manageForm = (e: SubmitEvent<HTMLFormElement>) => {
  e.preventDefault();

  const navigate = useNavigate();
  navigate("/dashboard");
};

const FormInput = ({
  label,
  type,
  placeholder,
  name,
  id,
  icon,
  required,
  onChange,
}: {
  label: string;
  type: string;
  placeholder: string;
  name: string;
  id: string;
  icon?: JSX.Element;
  required?: boolean;
  onChange?: (e: any) => void;
}) => {
  return (
    <div className="flex flex-col w-full">
      <label htmlFor={id} className="font-semibold my-2 text-[13px]">
        {label}
      </label>
      <div className="flex items-center gap-3 border border-[#d3d7e0] rounded-lg px-4 py-3 focus-within:border-[#2563EB] focus-within:ring-2 focus-within:ring-[#2563EB]/20 transition">
        {icon}
        <input
          required={required}
          onChange={onChange}
          type={type}
          id={id}
          name={name}
          placeholder={placeholder}
          autoComplete={type == "email" ? "email" : "current-password"}
          className="focus:outline-0 w-full"
        />
      </div>
    </div>
  );
};

const Form = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [errors, setErrors] = useState("");

  const navigate = useNavigate();

  const handleSubmit = (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (email.length === 0) {
      setErrors("Correo electrónico requerido");
    } else if (password.length === 0) {
      setErrors("Contraseña requerida");
    } else {
      navigate("/dashboard");
    }

    setTimeout(() => {
      setErrors("");
    }, 5000);

    console.log(errors);
  };

  return (
    <form
      onSubmit={(e) => manageForm(e)}
      className="bg-[#fdfefe] p-2 shadow-lg flex flex-col items-center min-h-full max-h-max py-15 px-10 lg:w-2/3"
    >
      <h1 className="text-xl lg:text-2xl font-bold text-center">
        Bienvenido a CreditPlanet
      </h1>
      <p className="text-[#78787e] mb-5 text-center">
        Inicia sesión para gestionar tus finanzas
      </p>
      <FormInput
        label="Correo electrónico"
        type="email"
        placeholder="tucorreo@gmail.com"
        name="email"
        id="email"
        icon={<Mail className="size-7" color="#8e96a5" />}
        onChange={(e) => setEmail(e.target.value)}
      />
      <FormInput
        label="Contraseña"
        type="password"
        placeholder="******"
        name="password"
        id="password"
        icon={<Lock className="size-7" color="#8e96a5" />}
        onChange={(e) => setPassword(e.target.value)}
      />
      <div className="flex items-center justify-between w-full my-2">
        <div className="flex items-center gap-2">
          <input type="checkbox" className="size-5" />{" "}
          <p className="text-sm text-[#78787e]">Recuérdame</p>
        </div>
        <div className="w-max">
          <Link to="/forgot-password" className="text-sm text-[#286ef7] w-max">
            ¿Olvidaste tu contraseña?
          </Link>
        </div>
      </div>
      <Button
        type="form"
        text="Iniciar sesión"
        className="mt-5 w-full"
        onClick={(e) => handleSubmit(e)}
      />
      <p className="text-center text-sm mt-3">
        ¿Aún no tienes cuenta?
        <Link to="/registro" target="_blank" className="text-[#3c7af5] ml-1">
          Regístrate
        </Link>
      </p>
      {errors.length > 0 && (
        <>
          <p className="text-center text-sm mt-3 text-[#ff0000]">{errors}</p>
        </>
      )}
    </form>
  );
};

function LoginPage() {
  useEffect(() => {
    document.title = "CreditPlanet | Login";
  });

  return (
    <main className="bg-[#edf4fc] h-screen flex items-center justify-center">
      <img
        src="/promo.svg"
        alt="asd"
        className="w-1/2 h-screen lg:block hidden relative -top-10"
      />
      <section className="lg:w-2/3 md:w-1/2 w-4/5 h-4/5 lg:flex justify-center">
        <Form />
      </section>
    </main>
  );
}

export default LoginPage;
