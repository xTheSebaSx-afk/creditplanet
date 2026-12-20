import { useEffect, useState, type SubmitEvent } from "react";
import { Mail, Lock } from "@icons";
import { Button, FormInput } from "@/components/ui";
import { PATHS } from "@/routes/paths";
import { Link, useNavigate } from "react-router-dom";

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
      navigate(PATHS.dashboard.root);
    }

    setTimeout(() => {
      setErrors("");
    }, 5000);

    console.log(errors);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-surface p-2 shadow-lg flex flex-col items-center min-h-full max-h-max py-8 sm:py-15 px-4 sm:px-10 lg:w-2/3"
    >
      <h1 className="text-xl lg:text-2xl font-bold text-center">
        Bienvenido a CreditPlanet
      </h1>
      <p className="text-muted mb-5 text-center">
        Inicia sesión para gestionar tus finanzas
      </p>
      <FormInput
        label="Correo electrónico"
        type="email"
        placeholder="tucorreo@gmail.com"
        name="email"
        id="email"
        icon={<Mail className="size-7" color="var(--color-muted)" />}
        onChange={(e) => setEmail(e.target.value)}
      />
      <FormInput
        label="Contraseña"
        type="password"
        placeholder="******"
        name="password"
        id="password"
        icon={<Lock className="size-7" color="var(--color-muted)" />}
        onChange={(e) => setPassword(e.target.value)}
      />
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 w-full my-2">
        <div className="flex items-center gap-2">
          <input type="checkbox" aria-label="Recuérdame" className="size-6" />{" "}
          <p className="text-sm text-muted">Recuérdame</p>
        </div>
        <div className="w-max">
          <Link to="/forgot-password" className="text-sm text-primary w-max">
            ¿Olvidaste tu contraseña?
          </Link>
        </div>
      </div>
      <Button variant="form" type="submit" className="mt-5 w-full">
        Iniciar sesión
      </Button>
      <p className="text-center text-sm mt-3">
        ¿Aún no tienes cuenta?
        <Link
          to={PATHS.register}
          target="_blank"
          className="text-primary ml-1"
        >
          Regístrate
        </Link>
      </p>
      {errors.length > 0 && (
        <>
          <p role="alert" className="text-center text-sm mt-3 text-action-danger">{errors}</p>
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
    <main className="bg-primary-soft min-h-dvh py-5 flex items-center justify-center">
      <img
        src="/promo.svg"
        alt=""
        className="w-1/2 h-screen lg:block hidden relative -top-10"
      />
      <section className="lg:w-2/3 md:w-1/2 w-[92%] sm:w-4/5 min-w-0 lg:flex justify-center">
        <Form />
      </section>
    </main>
  );
}

export default LoginPage;
