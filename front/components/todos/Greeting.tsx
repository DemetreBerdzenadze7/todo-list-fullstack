import TodayDate from "./TodayDate";

type GreetingProps = {
  name: string;
};

export default function Greeting({ name }: GreetingProps) {
  return (
    <div className="animate-fade-up">
      <TodayDate />
      <h1 className="mt-1 text-title font-bold tracking-tight tablet:text-[2.25rem]">
        Hello,{" "}
        <span className="bg-linear-to-r from-primary via-pink to-accent bg-clip-text text-transparent">
          {name}
        </span>{" "}
        👋
      </h1>
      <p className="mt-2 text-body text-muted">
        Here is what you have planned for today.
      </p>
    </div>
  );
}
