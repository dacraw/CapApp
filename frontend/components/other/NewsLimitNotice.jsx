import React from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCircleInfo } from "@fortawesome/free-solid-svg-icons";

// Shown when our news provider's free plan limit is reached.
export default function NewsLimitNotice({ hasArticles }) {
  return (
    <div className="news-limit-notice" role="status">
      <FontAwesomeIcon icon={faCircleInfo} />
      <div>
        <strong>News API limit of 5 calls per minute has been reached</strong>
        <p>
          CapApp uses a free news plan.{" "}
          {hasArticles
            ? "Here's the news we saved earlier. Refresh in about a minute for the latest."
            : "Refresh in about a minute to load the news."}
        </p>
      </div>
    </div>
  );
}
