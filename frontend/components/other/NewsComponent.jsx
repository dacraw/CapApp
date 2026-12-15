import { useSelector } from "react-redux";
import React, { useEffect } from "react";
import NewsComponentItem from "./NewsComponentItem";
import { useDispatch } from "react-redux";
import { fetchBusinessNews } from "../../actions/newsActions";
import NewsComponentSkeleton from "./newsComponentSkeleton";

export default function NewsComponent(props) {
  const dispatch = useDispatch();
  const newsLoading = useSelector((state) => state.loading.newsLoader);

  useEffect(() => {
    dispatch(fetchBusinessNews());
  }, []);

  const news = useSelector((state) => state.entities.news);
  const newsItems = Object.values(news);
  return (
    <div className="dashboard-news">
      <h1>Today's Top Business News</h1>
      {newsItems.length ? (
        newsItems.map((newsItem, idx) => (
          <NewsComponentItem key={idx} newsItem={newsItem} />
        ))
      ) : newsLoading !== false ? (
        <NewsComponentSkeleton />
      ) : (
        <p>No news is available right now.</p>
      )}
    </div>
  );
}
