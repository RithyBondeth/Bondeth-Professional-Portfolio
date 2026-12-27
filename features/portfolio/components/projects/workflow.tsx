import { GlyphHeading } from "@/shared/components/ui/glyph-mound-text";
import Image from "next/image";
import type { Locale } from "@/shared/i18n";
import { WorkflowSteps } from "./workflow-steps";

type Flow = { steps: [string, string][]; lesson: string };
const flows: Record<string, Record<Locale, Flow>> = {
  "bondex-buddy": {
    en: {
      steps: [
        [
          "Desktop",
          "A click on Blue Jelly opens the pocket. Clicks on transparent pixels pass through to your work.",
        ],
        [
          "TypeScript",
          "The timer and task state stay separate from the animation. Switching companions preserves the current session.",
        ],
        [
          "Rust + Tauri",
          "The desktop shell handles window placement and tray actions. Your tasks stay on your device.",
        ],
      ],
      lesson:
        "A reminder can wait until a focus session ends. Keeping the timer separate from the renderer makes that rule testable.",
    },
    km: {
      steps: [
        [
          "ផ្ទៃអេក្រង់",
          "ចុចលើ Blue Jelly ដើម្បីបើកឧបករណ៍។ ផ្ទៃថ្លាអនុញ្ញាតឱ្យចុចទៅកម្មវិធីខាងក្រោម។",
        ],
        [
          "TypeScript",
          "ម៉ោងនិងកិច្ចការដំណើរការដាច់ពីចលនា។ ប្ដូរតួអង្គដោយរក្សាពេលវេលាដដែល។",
        ],
        [
          "Rust + Tauri",
          "កម្មវិធីគ្រប់គ្រងទីតាំងបង្អួច។ កិច្ចការត្រូវបានរក្សាទុកលើឧបករណ៍។",
        ],
      ],
      lesson: "ការរំលឹកអាចរង់ចាំរហូតដល់ចប់ម៉ោងផ្តោតអារម្មណ៍។",
    },
  },
  "bondeth-ai": {
    en: {
      steps: [
        [
          "Workspace",
          "Choose a speech task in the Next.js workspace, such as transcribing a bilingual recording.",
        ],
        [
          "FastAPI",
          "A Python service coordinates the speech engines on the host.",
        ],
        [
          "Review",
          "Compare the text with the recording, especially at points where the speaker switches languages.",
        ],
      ],
      lesson:
        "This project is in development. The portfolio demo uses local browser voices and a prepared transcript.",
    },
    km: {
      steps: [
        [
          "ផ្ទាំងការងារ",
          "ជ្រើសរើសមុខងារសំឡេងក្នុង Next.js ដូចជាការបម្លែងសំឡេងពីរភាសាទៅជាអត្ថបទ។",
        ],
        ["FastAPI", "សេវា Python សម្របសម្រួលម៉ាស៊ីនសំឡេងលើម៉ាស៊ីនមេ។"],
        [
          "ពិនិត្យ",
          "ផ្ទៀងផ្ទាត់អត្ថបទនឹងសំឡេង ជាពិសេសកន្លែងដែលអ្នកនិយាយប្ដូរភាសា។",
        ],
      ],
      lesson:
        "គម្រោងកំពុងអភិវឌ្ឍ។ គំរូប្រើសំឡេងក្នុងកម្មវិធីរុករក និងអត្ថបទដែលរៀបចំជាមុន។",
    },
  },
  "apsara-wallet": {
    en: {
      steps: [
        [
          "Receipt",
          "Apple Vision or ML Kit reads the receipt on the phone. Dart code parses the extracted text.",
        ],
        [
          "Ledger",
          "The server stores each amount in whole riel, so transfers have a single source of truth.",
        ],
        [
          "Display",
          "The app converts that balance to dollars at display time. Offline, it shows the last successful snapshot.",
        ],
      ],
      lesson:
        "A changing rate can change the displayed dollar value while the recorded riel balance stays the same.",
    },
    km: {
      steps: [
        [
          "បង្កាន់ដៃ",
          "Apple Vision ឬ ML Kit អានបង្កាន់ដៃលើទូរស័ព្ទ ហើយ Dart បំបែកអត្ថបទ។",
        ],
        ["បញ្ជីគណនី", "ម៉ាស៊ីនមេរក្សាទុកចំនួនទឹកប្រាក់ជារៀល។"],
        [
          "បង្ហាញ",
          "កម្មវិធីបម្លែងសមតុល្យទៅដុល្លារនៅពេលបង្ហាញ។ ពេលគ្មានអ៊ីនធឺណិត វាបង្ហាញទិន្នន័យចុងក្រោយ។",
        ],
      ],
      lesson: "អត្រាប្ដូរប្រាក់អាចប្ដូរតម្លៃជាដុល្លារ ខណៈសមតុល្យរៀលនៅដដែល។",
    },
  },
  "apsara-assistant": {
    en: {
      steps: [
        [
          "Message",
          "A customer asks about a product on Telegram or Messenger. The assistant follows the language of each message.",
        ],
        [
          "Catalogue",
          "The shop supplies the item and prices in both currencies. Missing delivery fees go back to the seller.",
        ],
        [
          "Receipt",
          "The assistant checks the receipt against the order and flags mismatches or duplicates.",
        ],
        ["Seller", "The seller reviews the result and confirms the payment."],
      ],
      lesson:
        "The assistant can check evidence, but the shop owner retains control over payment confirmation.",
    },
    km: {
      steps: [
        [
          "សារ",
          "អតិថិជនសួរអំពីទំនិញតាម Telegram ឬ Messenger។ ជំនួយការឆ្លើយតាមភាសាសារនីមួយៗ។",
        ],
        [
          "បញ្ជីទំនិញ",
          "ហាងផ្ដល់តម្លៃជាពីររូបិយប័ណ្ណ។ ជំនួយការសួរម្ចាស់ហាងបើខ្វះតម្លៃដឹកជញ្ជូន។",
        ],
        ["បង្កាន់ដៃ", "ជំនួយការផ្ទៀងផ្ទាត់បង្កាន់ដៃនឹងការបញ្ជាទិញ។"],
        ["អ្នកលក់", "អ្នកលក់ពិនិត្យលទ្ធផល ហើយបញ្ជាក់ការទូទាត់។"],
      ],
      lesson: "ម្ចាស់ហាងនៅតែជាអ្នកសម្រេចចុងក្រោយលើការទូទាត់។",
    },
  },
  "apsara-talent": {
    en: {
      steps: [
        [
          "Web & mobile",
          "A candidate builds a profile in English or Khmer. Employers describe roles and skills.",
        ],
        [
          "Nest.js gateway",
          "The gateway connects six services for accounts, users, jobs, chat, résumés and notifications over TCP.",
        ],
        [
          "PostgreSQL + pgvector",
          "Job titles, career interests and shared skills inform the ranking. Related titles can match even when the wording differs.",
        ],
        [
          "Candidate dashboard",
          "Candidates see mutual matches. Applying for a specific vacancy starts a separate hiring process.",
        ],
      ],
      lesson:
        "When a profile lacks an embedding, exact overlap keeps recommendations available until the vector is ready.",
    },
    km: {
      steps: [
        [
          "គេហទំព័រ និងទូរស័ព្ទ",
          "បេក្ខជនបង្កើតប្រវត្តិរូបជាភាសាខ្មែរ ឬអង់គ្លេស។ ក្រុមហ៊ុនបញ្ជាក់តួនាទី និងជំនាញ។",
        ],
        [
          "Nest.js gateway",
          "Gateway ភ្ជាប់សេវាចំនួនប្រាំមួយតាម TCP សម្រាប់គណនី អ្នកប្រើ ការងារ សារ ប្រវត្តិរូប និងការជូនដំណឹង។",
        ],
        [
          "PostgreSQL + pgvector",
          "ប្រព័ន្ធប្រៀបធៀបតួនាទី គោលដៅអាជីព និងជំនាញ ដើម្បីរកភាពស្រដៀងគ្នាតាមអត្ថន័យ។",
        ],
        [
          "ផ្ទាំងបេក្ខជន",
          "បេក្ខជនឃើញការផ្គូផ្គងគ្នា។ ការដាក់ពាក្យទៅមុខតំណែងណាមួយចាប់ផ្តើមដំណើរការដោយឡែក។",
        ],
      ],
      lesson:
        "ពេល embedding មិនទាន់រួច ប្រព័ន្ធនៅតែអាចណែនាំតាមពាក្យដែលដូចគ្នា។",
    },
  },
  askdb: {
    en: {
      steps: [
        [
          "Question",
          "Ask a question about a connected database. AskDB selects the relevant schema for the model.",
        ],
        [
          "SQL generation",
          "A hosted or local model drafts a query. Each attempt stays visible for inspection.",
        ],
        [
          "SQLGlot + database",
          "The parser rejects writes and multiple statements. The database also runs in read-only mode. Failed attempts can be repaired twice by default.",
        ],
        [
          "Table or chart",
          "Inspect the rows, edit the SQL or ask a follow-up. Edited queries go through the same validation.",
        ],
      ],
      lesson:
        "Different SQL can return the same answer. The evaluation checks result rows against reference results across 35 Chinook questions.",
    },
    km: {
      steps: [
        [
          "សំណួរ",
          "សួរអំពីទិន្នន័យ។ AskDB ជ្រើសរើសរចនាសម្ព័ន្ធតារាងដែលពាក់ព័ន្ធ។",
        ],
        [
          "បង្កើត SQL",
          "ម៉ូដែលក្នុងម៉ាស៊ីន ឬលើម៉ាស៊ីនមេ សរសេរ SQL ដែលអាចពិនិត្យបានគ្រប់លើក។",
        ],
        [
          "SQLGlot និងទិន្នន័យ",
          "ប្រព័ន្ធបដិសេធការសរសេរ និងពាក្យបញ្ជាច្រើន។ មូលដ្ឋានទិន្នន័យអនុញ្ញាតតែការអាន។",
        ],
        [
          "តារាង ឬក្រាប",
          "ពិនិត្យលទ្ធផល កែ SQL ឬសួរបន្ត។ SQL ដែលបានកែក៏ត្រូវឆ្លងកាត់ការត្រួតពិនិត្យដូចគ្នា។",
        ],
      ],
      lesson:
        "SQL ផ្សេងគ្នាអាចផ្តល់ចម្លើយដូចគ្នា។ ការវាយតម្លៃប្រៀបធៀបលទ្ធផលនៃសំណួរ ៣៥ លើ Chinook។",
    },
  },
  "bondex-notch": {
    en: {
      steps: [
        [
          "Music source",
          "Music and Spotify expose playback through scripting dictionaries. Browser audio comes from the active media session.",
        ],
        [
          "Apple Events",
          "Reading tab URLs in a batch reduced browser lookup time from 1.1 seconds to about 185 milliseconds.",
        ],
        [
          "Core Animation",
          "The render server animates the equaliser bars so SwiftUI can stop redrawing the entire panel on each frame.",
        ],
      ],
      lesson:
        "Moving the equaliser off the SwiftUI update loop reduced CPU usage during music playback.",
    },
    km: {
      steps: [
        [
          "ប្រភពតន្ត្រី",
          "កម្មវិធីអានព័ត៌មានចាក់តន្ត្រីពី Music, Spotify ឬផ្ទាំងកម្មវិធីរុករក។",
        ],
        [
          "Apple Events",
          "ការអាន URL ទាំងអស់ក្នុងពេលតែមួយកាត់បន្ថយពេលពី ១.១ វិនាទី មកប្រហែល ១៨៥ មិល្លីវិនាទី។",
        ],
        [
          "Core Animation",
          "ម៉ាស៊ីនបង្ហាញគំនូរជីវចលធ្វើចលនារបារសំឡេង ដូច្នេះ SwiftUI មិនចាំបាច់គូរផ្ទាំងទាំងមូលឡើងវិញរាល់ហ្វ្រេម។",
        ],
      ],
      lesson:
        "ការផ្ទេរចលនារបារសំឡេងចេញពី SwiftUI ជួយកាត់បន្ថយការប្រើ CPU ពេលចាក់តន្ត្រី។",
    },
  },
  "the-ghost-debt": {
    en: {
      steps: [
        [
          "Explore",
          "The player looks for clues in a house in 1932 Cambodia. A lamp consumes oil and matches.",
        ],
        [
          "Inspect",
          "The satchel opens objects in 3D. The notebook holds the map, objectives and collected papers.",
        ],
        [
          "React",
          "Player actions trigger hauntings. The player uses clues to solve environmental puzzles and advance the story.",
        ],
      ],
      lesson:
        "Putting maps and clues inside the scene lets the player investigate without a permanent overlay.",
    },
    km: {
      steps: [
        [
          "រុករក",
          "អ្នកលេងរកតម្រុយក្នុងផ្ទះនៅកម្ពុជាឆ្នាំ ១៩៣២ ដោយប្រើចង្កៀងប្រេង និងឈើគូស។",
        ],
        [
          "ពិនិត្យ",
          "ពិនិត្យវត្ថុជាទម្រង់ 3D ក្នុងកាបូប និងមើលផែនទី គោលដៅ និងឯកសារក្នុងសៀវភៅកត់ត្រា។",
        ],
        [
          "ឆ្លើយតប",
          "សកម្មភាពរបស់អ្នកលេងបង្កឱ្យមានការលង។ ដោះស្រាយល្បែងផ្គុំរូបដោយប្រើតម្រុយ។",
        ],
      ],
      lesson:
        "ការដាក់ផែនទី និងតម្រុយក្នុងឆាកអនុញ្ញាតឱ្យស៊ើបអង្កេតដោយមិនបាច់មានផ្ទាំងព័ត៌មានជាប់ជានិច្ច។",
    },
  },
};

export function Workflow({ slug, lang }: { slug: string; lang: Locale }) {
  const flow = flows[slug]?.[lang];
  if (!flow) return null;
  const km = lang === "km";
  return (
    <section
      className="mt-10 rounded-xl border border-border bg-card p-5 sm:p-7"
      aria-labelledby="workflow-title"
    >
      <h2 id="workflow-title" className="text-xl font-semibold">
        <GlyphHeading>{km ? "របៀបដំណើរការ" : "How it works"}</GlyphHeading>
      </h2>
      <WorkflowSteps key={slug} steps={flow.steps} />
      {slug === "apsara-talent" && (
        <figure className="mt-5">
          <Image
            src="/projects/apsara-talent/dashboard.webp"
            width={1600}
            height={1000}
            sizes="(min-width: 768px) 672px, 85vw"
            className="h-auto w-full max-w-2xl rounded-lg"
            alt={
              km
                ? "ផ្ទាំងបេក្ខជនបង្ហាញភាពពេញលេញនៃប្រវត្តិរូប និងការផ្គូផ្គង"
                : "Candidate dashboard showing profile completeness, likes and mutual matches"
            }
          />
          <figcaption className="mt-2 text-sm text-field-muted-foreground">
            {km
              ? "ផ្ទាំងបេក្ខជនរបស់ Apsara Talent"
              : "Apsara Talent · Candidate dashboard"}
          </figcaption>
        </figure>
      )}
      {slug === "bondex-notch" && (
        <div className="mt-6 grid gap-6 md:grid-cols-2">
          {[
            {
              name: km
                ? "ការប្រើ CPU ពេលចាក់តន្ត្រី"
                : "CPU use during playback",
              before: "12–14%",
              after: "3%",
              ratio: 3 / 14,
            },
            {
              name: km ? "រយៈពេលអាន URL ផ្ទាំង" : "Browser tab lookup",
              before: "1,100 ms",
              after: "≈185 ms",
              ratio: 185 / 1100,
            },
          ].map((metric) => (
            <figure className="space-y-3" key={metric.name}>
              <figcaption className="text-sm font-semibold">
                {metric.name}
              </figcaption>
              {[metric.before, metric.after].map((value, i) => (
                <div
                  key={value}
                  className="grid grid-cols-[3.25rem_minmax(0,1fr)_5.25rem] items-center gap-2 text-sm"
                >
                  <span>
                    {i ? (km ? "ក្រោយ" : "After") : km ? "មុន" : "Before"}
                  </span>
                  <span className="h-2 rounded-full bg-muted">
                    <span
                      className={
                        "block h-full rounded-full " +
                        (i ? "bg-primary" : "bg-foreground/50")
                      }
                      style={{ width: i ? metric.ratio * 100 + "%" : "100%" }}
                    />
                  </span>
                  <strong className="text-right">{value}</strong>
                </div>
              ))}
            </figure>
          ))}
        </div>
      )}
      <p className="mt-5 border-l-2 border-primary pl-4 text-sm leading-7">
        {flow.lesson}
      </p>
    </section>
  );
}
