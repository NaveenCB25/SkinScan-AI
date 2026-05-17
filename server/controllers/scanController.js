/**
 * scanController.js — Skin scan analysis, history, and deletion
 * Uses Postgres directly instead of Supabase client.
 */

const axios = require('axios');
const sql = require('../config/db');

const GROK_API_URL = 'https://api.x.ai/v1/chat/completions';

const parseAIResponse = (text) => {
  try {
    const jsonMatch = text.match(/```json\s*([\s\S]*?)\s*```/i) || text.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[1] || jsonMatch[0]);
    }
  } catch (e) {
    console.warn('JSON parse fallback:', e.message);
  }
  return {
    condition: 'Analysis Incomplete',
    severity: 'mild',
    cause: text || 'Unable to extract structured data from AI response.',
    remedy: 'Please consult a dermatologist for a proper diagnosis.',
    doctorRecommended: true,
  };
};

const analyzeScan = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No image file provided. Please upload an image.' });
    }

    const { buffer, mimetype } = req.file;
    const base64Image = buffer.toString('base64');
    const dataUrl = `data:${mimetype};base64,${base64Image}`;

    const prompt = `You are a medical AI assistant specializing in dermatology. Analyze the provided skin image carefully.

Return your analysis ONLY as a valid JSON object with this exact structure:
{
  "condition": "Name of the skin condition",
  "severity": "mild" or "moderate" or "severe",
  "cause": "2-3 sentences explaining the biological cause",
  "remedy": "Detailed remedy suggestions including home care and medical treatments",
  "doctorRecommended": true or false
}

Be accurate, empathetic, and professional. If the image is not a skin image or is too blurry to analyze, still return valid JSON with appropriate values.`;

    // Call Grok Vision API
    const grokResponse = await axios.post(
      GROK_API_URL,
      {
        model: 'grok-2-vision-1212',
        messages: [
          {
            role: 'user',
            content: [
              { type: 'image_url', image_url: { url: dataUrl, detail: 'high' } },
              { type: 'text', text: prompt },
            ],
          },
        ],
        max_tokens: 1024,
        temperature: 0.3,
      },
      {
        headers: {
          Authorization: `Bearer ${process.env.XAI_API_KEY}`,
          'Content-Type': 'application/json',
        },
        timeout: 30000,
      }
    );

    const rawText = grokResponse.data?.choices?.[0]?.message?.content || '';
    if (!rawText) {
      return res.status(500).json({ success: false, message: 'AI returned an empty response. Please try again.' });
    }

    const parsed = parseAIResponse(rawText);
    const severityMap = { mild: 'mild', moderate: 'moderate', severe: 'severe' };
    const severity = severityMap[parsed.severity?.toLowerCase()] || 'mild';

    // Insert into Postgres
    const insertedScans = await sql`
      INSERT INTO scans (
        user_id, image_base64, image_mime_type, condition, severity,
        cause, remedy, doctor_recommended, raw_response
      ) VALUES (
        ${req.user.id}, ${dataUrl}, ${mimetype}, ${parsed.condition || 'Unknown Condition'},
        ${severity}, ${parsed.cause || 'Not available'},
        ${parsed.remedy || 'Please consult a dermatologist'},
        ${Boolean(parsed.doctorRecommended)}, ${rawText}
      )
      RETURNING id, condition, severity, cause, remedy, doctor_recommended, image_base64, created_at
    `;

    const scan = insertedScans[0];

    res.status(201).json({
      success: true,
      message: 'Scan analyzed successfully',
      data: {
        id: scan.id,
        condition: scan.condition,
        severity: scan.severity,
        cause: scan.cause,
        remedy: scan.remedy,
        doctorRecommended: scan.doctor_recommended,
        imageBase64: scan.image_base64,
        createdAt: scan.created_at,
      },
    });
  } catch (error) {
    console.error('Scan analyze error:', error.message);

    if (error.code === 'ECONNABORTED') {
      return res.status(504).json({ success: false, message: 'AI analysis timed out. Please try again.' });
    }
    if (error.response?.status === 401) {
      return res.status(500).json({ success: false, message: 'Invalid API key. Please contact the administrator.' });
    }
    if (error.response?.status === 429) {
      return res.status(429).json({ success: false, message: 'AI service rate limit reached. Please wait a moment and try again.' });
    }

    res.status(500).json({ success: false, message: 'Failed to analyze image. Please try again.' });
  }
};

const getScanHistory = async (req, res) => {
  try {
    const { search, severity, page = 1, limit = 20 } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);

    let scans;
    let countResult;

    if (search && severity && severity !== 'all') {
      scans = await sql`
        SELECT id, condition, severity, cause, remedy, doctor_recommended, image_base64, created_at
        FROM scans
        WHERE user_id = ${req.user.id} 
          AND severity = ${severity} 
          AND condition ILIKE ${'%' + search + '%'}
        ORDER BY created_at DESC
        LIMIT ${parseInt(limit)} OFFSET ${offset}
      `;
      countResult = await sql`
        SELECT COUNT(*) FROM scans 
        WHERE user_id = ${req.user.id} 
          AND severity = ${severity} 
          AND condition ILIKE ${'%' + search + '%'}
      `;
    } else if (search) {
      scans = await sql`
        SELECT id, condition, severity, cause, remedy, doctor_recommended, image_base64, created_at
        FROM scans
        WHERE user_id = ${req.user.id} 
          AND condition ILIKE ${'%' + search + '%'}
        ORDER BY created_at DESC
        LIMIT ${parseInt(limit)} OFFSET ${offset}
      `;
      countResult = await sql`
        SELECT COUNT(*) FROM scans 
        WHERE user_id = ${req.user.id} 
          AND condition ILIKE ${'%' + search + '%'}
      `;
    } else if (severity && severity !== 'all') {
      scans = await sql`
        SELECT id, condition, severity, cause, remedy, doctor_recommended, image_base64, created_at
        FROM scans
        WHERE user_id = ${req.user.id} 
          AND severity = ${severity}
        ORDER BY created_at DESC
        LIMIT ${parseInt(limit)} OFFSET ${offset}
      `;
      countResult = await sql`
        SELECT COUNT(*) FROM scans 
        WHERE user_id = ${req.user.id} 
          AND severity = ${severity}
      `;
    } else {
      scans = await sql`
        SELECT id, condition, severity, cause, remedy, doctor_recommended, image_base64, created_at
        FROM scans
        WHERE user_id = ${req.user.id}
        ORDER BY created_at DESC
        LIMIT ${parseInt(limit)} OFFSET ${offset}
      `;
      countResult = await sql`
        SELECT COUNT(*) FROM scans 
        WHERE user_id = ${req.user.id}
      `;
    }

    const count = parseInt(countResult[0].count);

    const normalized = scans.map((s) => ({
      _id: s.id,
      condition: s.condition,
      severity: s.severity,
      cause: s.cause,
      remedy: s.remedy,
      doctorRecommended: s.doctor_recommended,
      imageBase64: s.image_base64,
      createdAt: s.created_at,
    }));

    res.status(200).json({
      success: true,
      data: normalized,
      pagination: {
        total: count,
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(count / parseInt(limit)),
      },
    });
  } catch (error) {
    console.error('Get history error:', error.message);
    res.status(500).json({ success: false, message: 'Failed to fetch scan history' });
  }
};

const deleteScan = async (req, res) => {
  try {
    const { id } = req.params;

    // Verify ownership
    const scans = await sql`
      SELECT id, user_id FROM scans WHERE id = ${id} LIMIT 1
    `;

    if (scans.length === 0) {
      return res.status(404).json({ success: false, message: 'Scan not found' });
    }
    
    if (scans[0].user_id !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized to delete this scan' });
    }

    await sql`DELETE FROM scans WHERE id = ${id}`;

    res.status(200).json({ success: true, message: 'Scan deleted successfully' });
  } catch (error) {
    console.error('Delete scan error:', error.message);
    res.status(500).json({ success: false, message: 'Failed to delete scan' });
  }
};

module.exports = { analyzeScan, getScanHistory, deleteScan };
