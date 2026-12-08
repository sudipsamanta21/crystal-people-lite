
import { supabase } from '../lib/supabase'

export const generateAIInsight = async (review) => {
    const { data, error } = await supabase.functions.invoke(
        'performance-insights',
        {
            body: {
                employee_name: review.employee_name,
                quality: review.quality,
                attendance: review.attendance,
                teamwork: review.teamwork,
                comment: review.comment
            }
        }
    )
    if (error) {
        console.error('AI Function Error:', error)
        throw error
    }
    if (!data) {
        throw new Error('AI function returned empty response')
    }
    console.log('AI Response:', data)
    if (data.error) {
        throw new Error(data.error)
    }
    return data
}