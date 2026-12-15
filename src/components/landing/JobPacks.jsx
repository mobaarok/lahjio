import { Link } from "react-router-dom";
import Icon from "../Icon";
import { darkButton, sectionTitle } from "./landingStyles";
import { useLocale } from "../../hooks/useLocale";

// "What do you do for work?": a tile for each real job pack (courses whose id
// starts with "job-"), on a pale indigo band. The last tile opens the rest.

// How many job tiles to show before the "N more" tile
const SHOWN_JOBS = 7;

// "Job pack: Drivers" -> "Drivers" (the tiles only need the job's name)
function jobName(title) {
  const parts = title.split(":");
  return parts[parts.length - 1].trim();
}

export default function JobPacks({ jobPacks }) {
  const { t, num, localized } = useLocale();

  // Show every pack when there are few; otherwise SHOWN_JOBS and a "more" tile
  const hasMore = jobPacks.length > SHOWN_JOBS + 1;
  const shown = hasMore ? jobPacks.slice(0, SHOWN_JOBS) : jobPacks;

  return (
    <section id="jobs" className="scroll-mt-20 bg-brand-tint px-4 py-16 sm:py-24">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className={`text-midnight ${sectionTitle}`}>{t("landing.jobs.title")}</h2>
            <p className="mt-3 text-lg leading-relaxed text-deep-soft">
              {t("landing.jobs.text", { count: num(jobPacks.length) })}
            </p>
          </div>
          <Link to="/courses?filter=jobs" className={darkButton}>
            {t("landing.jobs.all")}
            <Icon name="right" className="size-4 rtl:rotate-180" />
          </Link>
        </div>

        <ul className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {shown.map((course) => (
            <li key={course.id}>
              <Link
                to={`/courses/${course.id}`}
                className="flex min-h-15 items-center justify-between gap-3 rounded-[20px] bg-white p-4.5 font-bold text-midnight transition hover:ring-2 hover:ring-brand"
              >
                {jobName(localized(course, "title"))}
                <Icon name="right" className="size-4 shrink-0 text-brand rtl:rotate-180" />
              </Link>
            </li>
          ))}
          {/* The rest of the job packs are on the Courses page, already filtered to jobs */}
          {hasMore && (
            <li>
              <Link
                to="/courses?filter=jobs"
                className="flex min-h-15 items-center justify-between gap-3 rounded-[20px] bg-brand p-4.5 font-bold text-white transition hover:bg-brand-dark"
              >
                {t("landing.jobs.more", { count: num(jobPacks.length - SHOWN_JOBS) })}
                <Icon name="right" className="size-4 shrink-0 text-zest rtl:rotate-180" />
              </Link>
            </li>
          )}
        </ul>
      </div>
    </section>
  );
}
