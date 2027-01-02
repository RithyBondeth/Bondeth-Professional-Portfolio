import { ArchitectureMap } from "./architecture-map";
import type { Locale } from "@/shared/i18n";

export type Architecture = {
  layers: [string, string[], string][];
  evidence: string;
  revision?: string;
};

function architecture(slug: string, km: boolean): Architecture | undefined {
  switch (slug) {
    case "apsara-talent":
      return {
        layers: [
          [
            km ? "កម្មវិធី" : "Clients",
            ["Next.js", "Flutter"],
            km
              ? "កម្មវិធីវែប និងទូរស័ព្ទប្រើប្រវត្តិរូបបេក្ខជន និងក្រុមហ៊ុនរួមគ្នា។"
              : "The web and mobile clients share candidate and employer profiles.",
          ],
          [
            km ? "ច្រកចូល" : "Gateway",
            ["Nest.js · TCP"],
            km
              ? "ច្រកចូលបញ្ជូនសំណើទៅសេវា Nest.js តាម TCP។"
              : "The gateway routes requests to Nest.js services over TCP.",
          ],
          [
            km ? "សេវាផ្ទៃក្នុង" : "Services",
            km
              ? [
                  "គណនី",
                  "អ្នកប្រើ",
                  "ការងារ",
                  "សារ",
                  "ប្រវត្តិរូប",
                  "ការជូនដំណឹង",
                ]
              : ["Auth", "Users", "Jobs", "Chat", "Résumés", "Notifications"],
            km
              ? "សេវាទាំងប្រាំមួយប្រើបណ្ណាល័យកិច្ចសន្យារួម។ ការកែទិន្នន័យរួមអាចប៉ះពាល់សេវាច្រើន។"
              : "Six services share a contracts library. Changes to shared entities can affect several services.",
          ],
          [
            km ? "ទិន្នន័យរួម" : "Shared schema",
            ["PostgreSQL", "pgvector"],
            km
              ? "បើប្រវត្តិរូបមិនទាន់មាន embedding ប្រព័ន្ធផ្គូផ្គងតាមពាក្យដូចគ្នា។"
              : "Matching falls back to exact overlap when a profile lacks an embedding.",
          ],
        ],
        evidence: km
          ? "សេវាទាំងប្រាំមួយប្រើ schema រួម។ ក្នុងការសាកល្បងស្ដារទិន្នន័យតាមពេលវេលាជាក់លាក់លើ Neon ការស្ដារប្រើពេល ៣.៧ វិនាទី។"
          : "All six services share a schema. In a recovery drill, restoring the database from a Neon point-in-time branch took 3.7 seconds.",
      };
    case "askdb":
      return {
        layers: [
          [
            km ? "ប្រភព SQL" : "SQL inputs",
            [km ? "ម៉ូដែល" : "Model", km ? "កែដោយអ្នកប្រើ" : "Manual edit"],
            km
              ? "SQL ដែលបង្កើតដោយម៉ូដែល និងដែលអ្នកប្រើកែផ្ទាល់ ឆ្លងកាត់ការត្រួតពិនិត្យដូចគ្នា។"
              : "Generated and edited queries follow the same checks.",
          ],
          [
            km ? "ការផ្ទៀងផ្ទាត់" : "Validation",
            ["SQLGlot"],
            km
              ? "កម្មវិធីវិភាគរារាំងការសរសេរ ការកែ schema និងពាក្យបញ្ជាច្រើន។"
              : "The parser blocks writes, schema changes and multiple statements.",
          ],
          [
            km ? "អានតែប៉ុណ្ណោះ" : "Read-only session",
            ["SQLite", "PostgreSQL"],
            km
              ? "SQLite បើកសម្រាប់តែអាន។ PostgreSQL ប្រើប្រតិបត្តិការសម្រាប់តែអាន។"
              : "SQLite opens read-only. PostgreSQL uses read-only transactions.",
          ],
          [
            km ? "លទ្ធផល" : "Results",
            km ? ["តារាង", "ក្រាប"] : ["Table", "Chart"],
            km
              ? "ពិនិត្យជួរទិន្នន័យ កែ SQL ឬសួរសំណួរបន្ត។"
              : "Inspect the rows, edit the SQL or ask a follow-up question.",
          ],
        ],
        evidence: km
          ? "តេស្តប្រៀបធៀបជួរទិន្នន័យដែលទទួលបានជាមួយលទ្ធផលគំរូសម្រាប់សំណួរ Chinook ៣៥។ មិនទាន់មានពិន្ទុភាពត្រឹមត្រូវរបស់ម៉ូដែលទេ។"
          : "The evaluation compares result rows with reference queries for 35 Chinook questions. Model accuracy has yet to be published.",
        revision: "9be9185",
      };
    case "bondex-notch":
      return {
        layers: [
          [
            km ? "ប្រភព" : "Sources",
            ["Music", "Spotify", km ? "កម្មវិធីរុករក" : "Browser"],
            km
              ? "Music និង Spotify ផ្ដល់ស្ថានភាពចាក់តន្ត្រី។ ផ្ទាំងកម្មវិធីរុករកផ្ដល់ព័ត៌មានអំពីការចាក់មេឌៀ។"
              : "Music and Spotify expose playback state. Browser tabs expose their media session.",
          ],
          [
            km ? "ការអានទិន្នន័យ" : "Media lookup",
            ["Apple Events"],
            km
              ? "Apple Event មួយអាន URL របស់គ្រប់ផ្ទាំងក្នុងពេលតែមួយ។"
              : "One Apple Event fetches all tab URLs in a batch.",
          ],
          [
            km ? "ផ្ទាំង" : "Panel",
            ["SwiftUI"],
            km
              ? "ឧបករណ៍នីមួយៗឈប់ប្រមូលទិន្នន័យពេលអ្នកបិទវា។"
              : "Each widget stops collecting data when disabled.",
          ],
          [
            km ? "ចលនារបារសំឡេង" : "Equaliser",
            ["Core Animation"],
            km
              ? "ម៉ាស៊ីនបង្ហាញធ្វើចលនារបារនីមួយៗដោយឯករាជ្យពីការគូរឡើងវិញរបស់ SwiftUI។"
              : "The render server animates each bar independently of SwiftUI redraws.",
          ],
        ],
        evidence: km
          ? "ការផ្ទេរចលនារបារសំឡេងទៅ Core Animation កាត់បន្ថយការប្រើ CPU ពេលចាក់តន្ត្រីពី ១២–១៤% មក ៣%។"
          : "Moving the equaliser animation out of SwiftUI’s update loop reduced app CPU use from 12–14% to 3% during music playback.",
      };
    case "the-ghost-debt":
      return {
        layers: [
          [
            km ? "សកម្មភាពអ្នកលេង" : "Player actions",
            km ? ["រុករក", "ពិនិត្យវត្ថុ"] : ["Explore", "Inspect"],
            km
              ? "អ្នកលេងប្រមូលតម្រុយ និងគ្រប់គ្រងឈើគូសនិងប្រេងចង្កៀង។"
              : "Players gather clues and manage matches and lamp oil.",
          ],
          [
            km ? "តក្កវិជ្ជាហ្គេម" : "Game logic",
            ["TypeScript"],
            km
              ? "សកម្មភាពអ្នកលេងបង្កឱ្យមានការលង។ ចំណុចរក្សាទុកកត់ត្រាវឌ្ឍនភាពក្នុងកម្មវិធីរុករក។"
              : "Player actions trigger hauntings. Checkpoints preserve progress in the browser.",
          ],
          [
            km ? "ឆាក 3D" : "3D scene",
            ["Babylon.js"],
            km
              ? "កាបូប និងសៀវភៅកត់ត្រាផ្ទុកវត្ថុ ផែនទី និងតម្រុយក្នុងឆាក។"
              : "The satchel and notebook keep objects, maps and clues inside the scene.",
          ],
          [
            km ? "បង្ហាញក្នុងកម្មវិធីរុករក" : "Browser rendering",
            ["WebGPU"],
            km
              ? "ប្រព័ន្ធកែតម្រូវកម្រិតភាពច្បាស់នៅពេលការបង្ហាញហ្វ្រេមប្រើពេលយូរ។"
              : "Rendering resolution adapts when frames take too long to draw.",
          ],
        ],
        evidence: km
          ? "អាចលេងភាគទី ១ ចាប់ពីដើមដល់ចប់ក្នុងកម្មវិធីរុករកដែលគាំទ្រ WebGPU ជាមួយសំឡេងជាភាសាខ្មែរ និងអក្សររត់ពីរភាសា។"
          : "Episode I is playable from start to finish in a WebGPU browser, with Khmer voice acting and English and Khmer subtitles.",
        revision: "a527567",
      };
  }
}

export function ArchitectureDiagram({
  slug,
  lang,
  repo,
}: {
  slug: string;
  lang: Locale;
  repo?: string;
}) {
  const km = lang === "km";
  const diagram = architecture(slug, km);
  if (!diagram) return null;
  return (
    <figure
      id="architecture"
      className="mt-8 scroll-mt-24 overflow-hidden rounded-2xl border border-border bg-card shadow-sm"
    >
      <ArchitectureMap key={slug} slug={slug} layers={diagram.layers} km={km} />
      <p className="px-5 py-4 sm:px-7 text-sm leading-7 text-field-muted-foreground">
        {diagram.evidence}{" "}
        {diagram.revision && repo && (
          <a
            className="inline-block text-primary underline underline-offset-4"
            href={`${repo}/commit/${diagram.revision}`}
          >
            {km ? "កូដប្រភព" : "Source"} · {diagram.revision} ↗
          </a>
        )}
      </p>
    </figure>
  );
}
