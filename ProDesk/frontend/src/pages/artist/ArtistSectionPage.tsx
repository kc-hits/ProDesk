
import { Music2 } from "lucide-react";

interface ArtistSectionPageProps {
  title: string;
  description: string;
}

const ArtistSectionPage = ({
  title,
  description,
}: ArtistSectionPageProps) => {
  return (
    <div dir="rtl" className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-white">
          {title}
        </h1>

        <p className="mt-2 text-sm leading-7 text-zinc-400">
          {description}
        </p>
      </div>

      <div className="flex min-h-[350px] flex-col items-center justify-center rounded-2xl border border-dashed border-white/10 bg-[#101116] px-5 text-center">
        <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-cyan-400/10 text-cyan-400">
          <Music2 size={30} />
        </div>

        <h2 className="text-lg font-semibold text-white">
          این بخش در حال توسعه است
        </h2>

        <p className="mt-2 max-w-md text-sm leading-7 text-zinc-500">
          امکانات این بخش در مراحل بعدی به ProDesk اضافه خواهد شد.
        </p>
      </div>
    </div>
  );
};

export default ArtistSectionPage;
