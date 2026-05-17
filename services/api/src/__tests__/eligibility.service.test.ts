import { EligibilityService } from '../services/eligibility.service';
import { db } from '../database/db';

jest.mock('../database/db', () => ({
  db: { query: jest.fn() },
}));

const mockedQuery = db.query as jest.Mock;

describe('EligibilityService', () => {
  let service: EligibilityService;

  beforeEach(() => {
    jest.clearAllMocks();
    service = new EligibilityService();
  });

  describe('computeForUser', () => {
    it('returns empty array when profile is missing', async () => {
      mockedQuery.mockResolvedValueOnce({ rows: [] });
      const out = await service.computeForUser('u1');
      expect(out).toEqual([]);
      expect(mockedQuery).toHaveBeenCalledTimes(1);
    });

    it('computes, persists, and sorts eligibility results', async () => {
      mockedQuery
        .mockResolvedValueOnce({
          rows: [{
            id: 'sp1',
            user_id: 'u1',
            normalised_gpa: '3.4',
            english_score_type: 'IELTS',
            english_overall: '7.0',
            work_experience_months: 24,
            field_interests: ['Data Science'],
            profile_score: 80,
          }],
        })
        .mockResolvedValueOnce({
          rows: [
            {
              id: 'c1', university_id: 'uni1', name: 'MSc Data', nfq_level: 9,
              field_of_study: 'Data Science', sub_field: 'Analytics', duration_months: 12,
              mode: 'full_time', annual_fee_eur: 15000, total_fee_eur: 15000,
              intakes: ['September'], min_gpa: '3.0', min_ielts: '6.5',
              work_exp_required_months: 0, modules: [], scholarship_available: false,
              created_at: new Date('2026-01-01'), updated_at: new Date('2026-01-01'),
              university_name: 'Uni A', short_name: 'UA', city: 'Dublin',
            },
            {
              id: 'c2', university_id: 'uni1', name: 'MSc AI', nfq_level: 9,
              field_of_study: 'AI', sub_field: 'ML', duration_months: 12,
              mode: 'full_time', annual_fee_eur: 14000, total_fee_eur: 14000,
              intakes: ['September'], min_gpa: '3.6', min_ielts: '7.5',
              work_exp_required_months: 36, modules: [], scholarship_available: false,
              created_at: new Date('2026-01-01'), updated_at: new Date('2026-01-01'),
              university_name: 'Uni A', short_name: 'UA', city: 'Dublin',
            },
          ],
        })
        .mockResolvedValue({ rows: [] });

      const out = await service.computeForUser('u1');
      expect(out.length).toBe(2);
      expect(out[0].matchScore).toBeGreaterThanOrEqual(out[1].matchScore);
      // 2 reads + 2 upserts
      expect(mockedQuery).toHaveBeenCalledTimes(4);
      expect(String(mockedQuery.mock.calls[2][0])).toContain('INSERT INTO eligibility_results');
      expect(String(mockedQuery.mock.calls[3][0])).toContain('INSERT INTO eligibility_results');
    });
  });

  describe('getForUser', () => {
    it('returns mapped results without filters', async () => {
      mockedQuery.mockResolvedValueOnce({
        rows: [{
          course_id: 'c1',
          match_score: '88',
          match_status: 'likely',
          gap_analysis: { gpaGap: 0 },
          improvement_tips: ['good'],
          computed_at: '2026-01-01',
          university_id: 'u1',
          name: 'Course 1',
          nfq_level: 9,
          field_of_study: 'Data Science',
          sub_field: 'ML',
          duration_months: 12,
          annual_fee_eur: 10000,
          total_fee_eur: 10000,
          intakes: ['September'],
          min_gpa: '3.0',
          min_ielts: '6.5',
          scholarship_available: false,
          university_name: 'Uni',
          short_name: 'UNI',
          city: 'Dublin',
          modules: [],
        }],
      });

      const out = await service.getForUser('u1');
      expect(out.length).toBe(1);
      expect(out[0].course?.name).toBe('Course 1');
      expect(out[0].matchScore).toBe(88);
      expect(mockedQuery).toHaveBeenCalledTimes(1);
    });

    it('adds status and field filters to query params', async () => {
      mockedQuery.mockResolvedValueOnce({ rows: [] });
      await service.getForUser('u1', { status: 'likely', field: 'Data Science' });
      const params = mockedQuery.mock.calls[0][1];
      expect(params).toEqual(['u1', 'likely', 'Data Science']);
    });
  });

  describe('checkSingle', () => {
    it('returns null when either profile or course is missing', async () => {
      mockedQuery
        .mockResolvedValueOnce({ rows: [] })
        .mockResolvedValueOnce({ rows: [] });
      const out = await service.checkSingle('u1', 'c1');
      expect(out).toBeNull();
    });

    it('computes eligibility for a single course', async () => {
      mockedQuery
        .mockResolvedValueOnce({ rows: [{
          id: 'sp1', normalised_gpa: '3.5', english_score_type: 'IELTS', english_overall: '7', work_experience_months: 24, profile_score: 75,
        }] })
        .mockResolvedValueOnce({ rows: [{
          id: 'c1', university_id: 'u1', name: 'Course 1', nfq_level: 9,
          field_of_study: 'Data Science', sub_field: 'ML', duration_months: 12,
          annual_fee_eur: 12000, total_fee_eur: 12000, intakes: ['September'],
          min_gpa: '3.0', min_ielts: '6.5', work_exp_required_months: 0,
          scholarship_available: false, modules: [],
          created_at: new Date('2026-01-01'), updated_at: new Date('2026-01-01'),
          university_name: 'Uni', short_name: 'UNI', city: 'Dublin',
        }] })
        .mockResolvedValueOnce({ rows: [{ field_interests: ['Data Science'] }] });

      const out = await service.checkSingle('u1', 'c1');
      expect(out).not.toBeNull();
      expect(out?.courseId).toBe('c1');
      expect(out?.matchStatus).toBeDefined();
    });
  });
});
