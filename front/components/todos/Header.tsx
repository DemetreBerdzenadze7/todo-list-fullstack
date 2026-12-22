import Logo from "@/components/ui/Logo";
import SignOutButton from "./SignOutButton";

type HeaderProps = {
  name: string;
  email: string;
};

export default function Header({ name, email }: HeaderProps) {
  return (
    <header className="sticky top-0 z-20 border-b border-border bg-background/70 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 tablet:px-8">
        <Logo />

        <div className="flex items-center gap-3">
          <div className="hidden text-right tablet:block">
            <p className="text-label font-semibold">{name}</p>
            <p className="text-caption text-muted">{email}</p>
          </div>

          {/* avatar: first letter of the name */}
          <span className="grid size-9 place-items-center rounded-full bg-linear-to-br from-primary to-pink text-label font-bold text-white shadow-glow">
            {name.charAt(0).toUpperCase()}
          </span>

          <SignOutButton />
        </div>
      </div>
    </header>
  );
}
