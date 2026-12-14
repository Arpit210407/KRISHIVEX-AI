import { useEffect, useState } from "react";

function CalendarWidget() {
  const [currentDate, setCurrentDate] = useState(new Date());

  useEffect(() => {
    // Keep the date current automatically
    const interval = setInterval(() => {
      setCurrentDate(new Date());
    }, 60000);

    return () => clearInterval(interval);
  }, []);

  const formatDate = (date) => {
    return date.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
  };

  // Next irrigation: 2 days from today
  const irrigationDate = new Date(currentDate);
  irrigationDate.setDate(currentDate.getDate() + 2);

  // Fertilizer application: 7 days from today
  const fertilizerDate = new Date(currentDate);
  fertilizerDate.setDate(currentDate.getDate() + 7);

  return (
    <div className="calendar-widget">
      <h3>🗓️ Calendar</h3>

      <div className="calendar-date">
        {formatDate(currentDate)}
      </div>

      <div className="calendar-task">
        <span>💧</span>

        <div>
          <strong>Next Irrigation</strong>
          <p>{formatDate(irrigationDate)}</p>
        </div>
      </div>

      <div className="calendar-task">
        <span>🌱</span>

        <div>
          <strong>Fertilizer</strong>
          <p>{formatDate(fertilizerDate)}</p>
        </div>
      </div>
    </div>
  );
}

export default CalendarWidget;