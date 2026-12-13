import { useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Eye, EyeOff } from "lucide-react";
import { saveUserEmail, saveUserName } from "@/lib/space";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import isotipoAsset from "@/assets/cada-menudo-isotipo.png.asset.json";

export const Route = createFileRoute("/registro")({
  head: () => ({
    meta: [
      { title: "Crea tu cuenta — Cada Menudo" },
      {
        name: "description",
        content:
          "Crea tu cuenta de Cada Menudo para acceder a tus finanzas personales y las de tu negocio.",
      },
      { property: "og:title", content: "Crea tu cuenta — Cada Menudo" },
      {
        property: "og:description",
        content:
          "Crea tu cuenta de Cada Menudo para acceder a tus finanzas personales y las de tu negocio.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: RegisterPage,
});

function RegisterPage() {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [country, setCountry] = useState("US");
  const [phone, setPhone] = useState("");
  const [accepted, setAccepted] = useState(false);
  const [smsAccepted, setSmsAccepted] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (email.trim() && !email.includes("@")) {
      setError("Escribe un correo válido.");
      return;
    }
    setError("");
    saveUserName(name);
    saveUserEmail(email);
    navigate({ to: "/espacios" });
  }

  return (
    <main className="relative min-h-screen bg-background px-5 py-8 sm:py-10">
      <div className="absolute inset-x-0 top-0 h-1.5 bg-brand-gradient" aria-hidden="true" />
      <div className="mx-auto w-full max-w-md">
        <header className="mb-7 flex flex-col items-center text-center">
          <Link
            to="/bienvenida"
            aria-label="Ir a la bienvenida de Cada Menudo"
            className="flex items-center gap-3"
          >
            <img
              src={isotipoAsset.url}
              alt=""
              width={759}
              height={713}
              className="h-14 w-auto object-contain"
            />
          </Link>
          <h1 className="mt-6 text-2xl font-bold text-foreground">Crea tu cuenta</h1>
        </header>
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-1.5">
            <label htmlFor="reg-name" className="block text-sm font-medium text-foreground">
              Nombre
            </label>
            <input
              id="reg-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              autoComplete="name"
              placeholder="Tu nombre"
              className="h-12 w-full rounded-lg border border-input bg-card px-3.5 text-sm outline-none focus:ring-2 focus:ring-ring"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="reg-email" className="block text-sm font-medium text-foreground">
              Correo
            </label>
            <input
              id="reg-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              placeholder="tu@correo.com"
              className="h-12 w-full rounded-lg border border-input bg-card px-3.5 text-sm outline-none focus:ring-2 focus:ring-ring"
            />
          </div>

          <div className="grid grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] gap-3">
            <div className="min-w-0 space-y-1.5">
              <label htmlFor="reg-country" className="block text-sm font-medium text-foreground">
                País
              </label>
              <select
                id="reg-country"
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                autoComplete="country"
                className="h-12 w-full min-w-0 rounded-lg border border-input bg-card px-3 text-sm outline-none focus:ring-2 focus:ring-ring"
              >
                <option value="US">Estados Unidos +1</option>
                <option value="PR">Puerto Rico +1</option>
                <option value="DO">Rep. Dominicana +1</option>
                <option value="MX">México +52</option>
                <option value="CO">Colombia +57</option>
                <option value="ES">España +34</option>
                <option value="CR">Costa Rica +506</option>
                <option value="PA">Panamá +507</option>
                <option value="PE">Perú +51</option>
                <option value="AR">Argentina +54</option>
                <option value="CL">Chile +56</option>
                <option value="GT">Guatemala +502</option>
                <option value="VE">Venezuela +58</option>
                <option value="EC">Ecuador +593</option>
                <option value="SV">El Salvador +503</option>
                <option value="HN">Honduras +504</option>
                <option value="NI">Nicaragua +505</option>
                <option value="BO">Bolivia +591</option>
                <option value="UY">Uruguay +598</option>
                <option value="PY">Paraguay +595</option>
                <option value="CA">Canadá +1</option>
              </select>
            </div>
            <div className="min-w-0 space-y-1.5">
              <label htmlFor="reg-phone" className="block text-sm font-medium text-foreground">
                Teléfono
              </label>
              <input
                id="reg-phone"
                type="tel"
                autoComplete="tel-national"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Tu número"
                className="h-12 w-full min-w-0 rounded-lg border border-input bg-card px-3.5 text-sm outline-none focus:ring-2 focus:ring-ring"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="reg-password" className="block text-sm font-medium text-foreground">
              Contraseña
            </label>
            <div className="relative">
              <input
                id="reg-password"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="new-password"
                placeholder="Crea una contraseña"
                className="h-12 w-full rounded-lg border border-input bg-card pl-3.5 pr-12 text-sm outline-none focus:ring-2 focus:ring-ring"
              />
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? "Ocultar contraseña" : "Ver contraseña"}
                title={showPassword ? "Ocultar contraseña" : "Ver contraseña"}
                className="absolute right-1.5 top-1.5 text-muted-foreground"
              >
                {showPassword ? <EyeOff /> : <Eye />}
              </Button>
            </div>
          </div>

          <div className="space-y-4 pt-1">
            <div className="flex items-start gap-3 text-sm leading-6">
              <Checkbox
                id="reg-terms"
                checked={accepted}
                onCheckedChange={(value) => setAccepted(value === true)}
                className="mt-1 h-5 w-5"
              />
              <div className="min-w-0 text-muted-foreground">
                <label htmlFor="reg-terms" className="cursor-pointer">
                  Acepto los{" "}
                </label>
                <Button
                  type="button"
                  variant="link"
                  disabled
                  title="Enlace oficial pendiente"
                  className="h-auto p-0 text-personal disabled:opacity-100"
                >
                  Términos
                </Button>
                {" y las "}
                <Button
                  type="button"
                  variant="link"
                  disabled
                  title="Enlace oficial pendiente"
                  className="h-auto p-0 text-personal disabled:opacity-100"
                >
                  Políticas
                </Button>
                .
              </div>
            </div>
            <div className="flex items-start gap-3 text-sm leading-6">
              <Checkbox
                id="reg-sms"
                checked={smsAccepted}
                onCheckedChange={(value) => setSmsAccepted(value === true)}
                className="mt-1 h-5 w-5"
                aria-describedby="sms-consent-description"
              />
              <div id="sms-consent-description" className="min-w-0 text-muted-foreground">
                <label htmlFor="reg-sms" className="cursor-pointer">
                  Al proporcionar su número de teléfono, usted acepta recibir mensajes de texto
                  informativos de Cada Menudo. El consentimiento no es una condición de compra.
                  Pueden aplicarse la frecuencia de mensajes y tarifas por mensajes y datos.
                  Responda HELP para ayuda y STOP para cancelar.
                </label>{" "}
                <Button
                  type="button"
                  variant="link"
                  disabled
                  title="Enlace oficial pendiente"
                  className="h-auto p-0 text-personal disabled:opacity-100"
                >
                  SMS Terms
                </Button>
              </div>
            </div>
          </div>

          {error && <p className="text-xs font-medium text-destructive">{error}</p>}

          <Button
            type="submit"
            className="h-12 w-full rounded-lg bg-brand-gradient text-base font-semibold text-primary-foreground shadow-sm transition-opacity hover:opacity-95"
          >
            Registrar
          </Button>

          <p className="pt-1 text-center text-sm">
            <span className="text-muted-foreground">¿Ya tienes una cuenta? </span>
            <Link to="/login" className="font-semibold text-personal hover:underline">
              Ingresar
            </Link>
          </p>
        </form>
        <div className="mt-6 text-center">
          <Link
            to="/espacios"
            className="text-xs font-medium text-muted-foreground hover:text-personal"
          >
            Explorar la plataforma sin iniciar sesión
          </Link>
        </div>
      </div>
    </main>
  );
}
