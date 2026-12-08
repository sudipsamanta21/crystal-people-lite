
import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, Star, Calendar, MessageSquare } from "lucide-react";
import { getReviews } from "../../services/reviewService";

const EmployeeReviews = () => {
  const { email } = useParams();
  const navigate = useNavigate();

  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadReviews = async () => {
      try {
        const employeeReviews = await getReviews(
          decodeURIComponent(email)
        );
        setReviews(employeeReviews);
      } catch (error) {
        console.error("Failed to load employee reviews:", error);
      } finally {
        setLoading(false);
      }
    };

    loadReviews();
  }, [email]);

  const average = (review) =>
    (
      (review.quality + review.attendance + review.teamwork) / 3
    ).toFixed(1);

  if (loading) {
    return <div className="p-8 text-center">Loading reviews...</div>;
  }

  return (
    <div className="min-h-screen bg-slate-50 p-6">
      <button
        onClick={() => navigate(-1)}
        className="mb-6 flex items-center gap-2 text-slate-600 hover:text-blue-600"
      >
        <ArrowLeft size={18} />
        Back to Employee Performance
      </button>

      <div className="mb-6 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 p-7 text-white">
        <h1 className="text-2xl font-bold">
          Employee Review History
        </h1>
        <p className="mt-2 text-blue-100">{decodeURIComponent(email)}</p>
        <p className="mt-3 text-sm">
          Total Reviews: {reviews.length}
        </p>
      </div>

      {reviews.length === 0 ? (
        <div className="rounded-xl bg-white p-10 text-center shadow-sm">
          <MessageSquare className="mx-auto mb-3 text-slate-400" size={35} />
          <h2 className="font-semibold text-slate-700">
            No reviews found
          </h2>
          <p className="mt-2 text-sm text-slate-500">
            This employee has no performance reviews yet.
          </p>
        </div>
      ) : (
        <div className="space-y-5">
          {reviews.map((review) => (
            <div
              key={review.id}
              className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
            >
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <h2 className="flex items-center gap-2 font-semibold text-slate-800">
                  <Calendar size={18} className="text-blue-600" />
                  {new Date(review.review_month).toLocaleDateString(
                    "en-IN",
                    { month: "long", year: "numeric" }
                  )}
                </h2>

                <span className="rounded-lg bg-blue-50 px-3 py-2 font-semibold text-blue-700">
                  {average(review)} / 5
                </span>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                {[
                  ["Output Quality", review.quality],
                  ["Attendance", review.attendance],
                  ["Teamwork", review.teamwork],
                ].map(([label, score]) => (
                  <div key={label} className="rounded-lg bg-slate-50 p-4">
                    <p className="text-sm text-slate-500">{label}</p>
                    <p className="mt-2 flex items-center gap-2 text-xl font-bold">
                      <Star size={18} className="text-amber-500" />
                      {score}/5
                    </p>
                  </div>
                ))}
              </div>

              <div className="mt-5 rounded-lg bg-slate-50 p-4">
                <h3 className="mb-2 font-semibold text-slate-700">
                  Manager Feedback
                </h3>
                <p className="text-sm leading-6 text-slate-600">
                  {review.comment}
                </p>
              </div>

              {review.ai_insight && (
                <div className="mt-4 rounded-lg border border-purple-100 bg-purple-50 p-4">
                  <h3 className="mb-2 font-semibold text-purple-800">
                    AI Performance Insight
                  </h3>
                  <p className="whitespace-pre-line text-sm leading-6 text-purple-700">
                    {review.ai_insight}
                  </p>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default EmployeeReviews;
