
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
    Calendar as BigCalendar,
    dateFnsLocalizer
} from "react-big-calendar";

import {
    format,
    parse,
    startOfWeek,
    getDay,
    isValid,
    addMonths
} from "date-fns";

import { enUS } from "date-fns/locale";

import API from "../services/api";

import "react-big-calendar/lib/css/react-big-calendar.css";
import "../calendar.css";

const locales = {
    "en-US": enUS
};

const localizer = dateFnsLocalizer({
    format,
    parse,
    startOfWeek,
    getDay,
    locales
});

const monthNames = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December"
];

function Calendar() {
    const navigate = useNavigate();

    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Controls the month currently displayed by the calendar.
    const [currentDate, setCurrentDate] = useState(new Date());

    useEffect(() => {
        const fetchApplications = async () => {
            try {
                setLoading(true);
                setError("");

                const response = await API.get("/applications");
                const applications = response.data.applications || [];

                const calendarEvents = [];

                applications.forEach((application) => {
                    if (application.assessmentDate) {
                        const assessmentDate = new Date(
                            application.assessmentDate
                        );

                        if (isValid(assessmentDate)) {
                            calendarEvents.push({
                                id: `${application._id}-assessment`,
                                title: `${application.company} - Assessment`,
                                start: assessmentDate,
                                end: assessmentDate,
                                allDay: true,
                                applicationId: application._id,
                                type: "Assessment"
                            });
                        }
                    }

                    if (application.interviewDate) {
                        const interviewDate = new Date(
                            application.interviewDate
                        );

                        if (isValid(interviewDate)) {
                            calendarEvents.push({
                                id: `${application._id}-interview`,
                                title: `${application.company} - Interview`,
                                start: interviewDate,
                                end: interviewDate,
                                allDay: true,
                                applicationId: application._id,
                                type: "Interview"
                            });
                        }
                    }
                });

                setEvents(calendarEvents);
            } catch (err) {
                console.error("Error fetching calendar events:", err);

                setError(
                    err.response?.data?.message ||
                    "Failed to load calendar events."
                );
            } finally {
                setLoading(false);
            }
        };

        fetchApplications();
    }, []);

    const handleSelectEvent = (event) => {
        if (!event.applicationId) return;

        navigate(`/applications?edit=${event.applicationId}`);
    };

    // Move to the previous month.
    const handlePreviousMonth = () => {
        setCurrentDate((previousDate) =>
            addMonths(previousDate, -1)
        );
    };

    // Move to the next month.
    const handleNextMonth = () => {
        setCurrentDate((previousDate) =>
            addMonths(previousDate, 1)
        );
    };

    // Return to the current month.
    const handleToday = () => {
        setCurrentDate(new Date());
    };

    // Change the displayed month directly.
    const handleMonthChange = (event) => {
        const selectedMonth = Number(event.target.value);

        setCurrentDate((previousDate) =>
            new Date(
                previousDate.getFullYear(),
                selectedMonth,
                1
            )
        );
    };

    // Change the displayed year directly.
    const handleYearChange = (event) => {
        const selectedYear = Number(event.target.value);

        setCurrentDate((previousDate) =>
            new Date(
                selectedYear,
                previousDate.getMonth(),
                1
            )
        );
    };

    const currentYear = new Date().getFullYear();

    const years = Array.from(
        { length: 21 },
        (_, index) => currentYear - 10 + index
    );

    // Include the selected year if navigation moves outside the range.
    if (!years.includes(currentDate.getFullYear())) {
        years.push(currentDate.getFullYear());
        years.sort((a, b) => a - b);
    }

    const eventStyleGetter = (event) => ({
        style: {
            backgroundColor:
                event.type === "Assessment" ? "#2563eb" : "#7c3aed",
            borderRadius: "6px",
            border: "none",
            color: "#ffffff",
            padding: "4px 6px",
            fontSize: "12px"
        }
    });

    return (
        <div className="calendar-page">
            <div className="calendar-header">
                <div>
                    <h1>Application Calendar</h1>
                    <p>
                        Keep track of your upcoming assessments and interviews.
                    </p>
                </div>
            </div>

            {error && (
                <p className="error-message">{error}</p>
            )}

            {loading ? (
                <div className="calendar-loading">
                    Loading calendar...
                </div>
            ) : (
                <>
                    <div className="calendar-legend">
                        <span>
                            <i className="assessment-dot"></i>
                            Assessment
                        </span>

                        <span>
                            <i className="interview-dot"></i>
                            Interview
                        </span>
                    </div>

                    <div className="calendar-container">

                        {/* Custom calendar navigation */}
                        <div className="calendar-custom-toolbar">
                            <div className="calendar-navigation">
                                <button
                                    type="button"
                                    onClick={handlePreviousMonth}
                                    className="calendar-nav-button"
                                >
                                    &#8592; Previous
                                </button>

                                <button
                                    type="button"
                                    onClick={handleToday}
                                    className="calendar-today-button"
                                >
                                    Today
                                </button>

                                <button
                                    type="button"
                                    onClick={handleNextMonth}
                                    className="calendar-nav-button"
                                >
                                    Next &#8594;
                                </button>
                            </div>

                            <div className="calendar-date-selectors">
                                <select
                                    value={currentDate.getMonth()}
                                    onChange={handleMonthChange}
                                    aria-label="Select month"
                                >
                                    {monthNames.map((month, index) => (
                                        <option
                                            key={month}
                                            value={index}
                                        >
                                            {month}
                                        </option>
                                    ))}
                                </select>

                                <select
                                    value={currentDate.getFullYear()}
                                    onChange={handleYearChange}
                                    aria-label="Select year"
                                >
                                    {years.map((year) => (
                                        <option
                                            key={year}
                                            value={year}
                                        >
                                            {year}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        <BigCalendar
                            localizer={localizer}
                            events={events}
                            date={currentDate}
                            onNavigate={(newDate) => setCurrentDate(newDate)}
                            startAccessor="start"
                            endAccessor="end"
                            titleAccessor="title"
                            style={{ height: 650 }}
                            views={["month"]}
                            view="month"
                            toolbar={false}
                            onSelectEvent={handleSelectEvent}
                            eventPropGetter={eventStyleGetter}
                            popup
                        />
                    </div>
                </>
            )}
        </div>
    );
}

export default Calendar;
