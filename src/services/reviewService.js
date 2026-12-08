import { supabase } from '../lib/supabase'

export const saveReview = async (review) => {
    const { data, error } = await supabase
        .from('reviews')
        .upsert(review, {
            onConflict: 'employee_email,review_month',
        })
        .select()
        .single()
    if (error) throw error
    return data
}

export const getReviews = async (employeeEmail = null) => {
    let query = supabase
        .from('reviews')
        .select('*')
        .order('review_month', { ascending: false })
    if (employeeEmail) {
        query = query.eq('employee_email', employeeEmail)
    }
    const { data, error } = await query
    if (error) throw error
    return data || []
}
export const getAllReviews = async () => {
    return getReviews()
}

export const saveAIInsight = async (reviewId, insight) => {
    const { data, error } = await supabase
        .from("reviews")
        .update({ ai_insight: insight })
        .eq("id", reviewId)
        .select()
        .single();
    if (error) throw error;
    return data;
};