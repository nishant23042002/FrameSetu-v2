-- Optional local preview fixtures. Never load into a production database.
INSERT INTO staff_auth.moderation_cases
  (id, target, subject, category, evidence, summary, sample, urgent, restricted, stage, assignee)
VALUES
  ('1bb993c1-288c-4b6b-b1cb-a13943da7fd1', 'Asset', 'Coastal portraits · Frame 06',
    'Image used without permission', 'Sample / portrait release', 'The subject disputes permission to display this portrait. Check the release for this frame.',
    true, true, true, 'received', (SELECT grant_id FROM staff_auth.review_team WHERE role = 'owner')),
  ('e0a3ffb4-cd4a-4726-98c7-e1ff0aef983b', 'Review', 'Wedding film · 2-star review',
    'Abuse', 'Sample / review text', 'The studio disputes a review describing a late delivery. Check for abuse and confirm the booking. A low rating alone is insufficient.',
    true, false, false, 'received', (SELECT grant_id FROM staff_auth.review_team WHERE role = 'reviewer')),
  ('4ece9d80-bad4-49d1-8310-e65eb50c5559', 'Profile', 'Mehendi studio · Bridal package',
    'Misleading price or quote', 'Sample / package quotation', 'A customer says travel fees were omitted from the displayed price. Compare the quoted inclusions with the listing.',
    true, false, false, 'received', NULL)
ON CONFLICT DO NOTHING;
