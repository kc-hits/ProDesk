
import { useParams } from "react-router-dom";
import ReviewsSection from "../../components/beats/ReviewsSection";

const BeatDetails = () => {
  const { beatId } = useParams();

  const beat = {
    id: beatId,
    title: "Dark Trap",
    producer: "Soheil",
    genre: "Trap",
    mood: "Dark",
    bpm: 145,
    musicalKey: "C Minor",
    description:
      "A dark trap beat with heavy 808s and atmospheric melodies.",
    licenses: [
      { id: 1, name: "Basic License", price: 29 },
      { id: 2, name: "Premium License", price: 59 },
      { id: 3, name: "Unlimited License", price: 99 },
    ],
  };

  return (
    <main className="min-h-screen bg-zinc-950 px-6 py-12 text-white">
      <div className="mx-auto max-w-6xl">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-2">
          {/* Beat Cover and Title */}
          <div>
            <div className="flex aspect-square items-center justify-center rounded-2xl border border-zinc-800 bg-zinc-900">
              <span className="text-8xl text-zinc-700">♫</span>
            </div>

            <div className="mt-6">
              <h1 className="text-4xl font-bold">{beat.title}</h1>

              <p className="mt-3 text-zinc-400">
                Produced by {beat.producer}
              </p>
            </div>
          </div>

          {/* Beat Information */}
          <div className="flex flex-col justify-center">
            <h2 className="mb-4 text-2xl font-semibold">
              Beat Information
            </h2>

            <div className="grid grid-cols-2 gap-4">
              {[
                ["Genre", beat.genre],
                ["Mood", beat.mood],
                ["BPM", beat.bpm],
                ["Key", beat.musicalKey],
              ].map(([label, value]) => (
                <div
                  key={label}
                  className="rounded-xl border border-zinc-800 bg-zinc-900 p-4"
                >
                  <p className="text-sm text-zinc-500">{label}</p>
                  <p className="mt-1 font-semibold">{value}</p>
                </div>
              ))}
            </div>

            <p className="mt-8 leading-7 text-zinc-400">
              {beat.description}
            </p>

            {/* Licenses */}
            <h2 className="mb-4 mt-10 text-2xl font-semibold">
              Select License
            </h2>

            <div className="space-y-3">
              {beat.licenses.map((license) => (
                <div
                  key={license.id}
                  className="flex items-center justify-between rounded-xl border border-zinc-800 bg-zinc-900 p-4"
                >
                  <span>{license.name}</span>
                  <span className="font-bold">${license.price}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Reviews Section */}
        {beat.id && <ReviewsSection beatId={beat.id} />}
      </div>
    </main>
  );
};

export default BeatDetails;
