import type { IncomingEmail } from "../src/hybrid-scorer.js";

export const POSITIVE_SAMPLE_EMAILS: IncomingEmail[] = [
  {
    id: "pos-01",
    subject: "Feeling anxious about my mental health and studies",
    sender: "Alice Student",
    sender_email: "s12345678@qub.ac.uk",
    received_datetime: "2025-01-12T22:15:00Z",
    body_preview: "I have been feeling very anxious and overwhelmed...",
    body_content:
      "Hi,\n\nI have been feeling very anxious and overwhelmed with everything lately. " +
      "My mental health is not good and I am struggling to keep up with my work. " +
      "Could I speak to someone in the wellbeing or counselling team this week?\n\nStudent ID: 12345678",
    is_read: false,
    has_attachments: false,
    importance: "high",
    to_recipients: ["pastoral.team@qub.ac.uk"],
    cc_recipients: []
  },
  {
    id: "pos-02",
    subject: "Missed tutorial and need to catch up",
    sender: "Ben Student",
    sender_email: "s23456789@qub.ac.uk",
    received_datetime: "2025-02-03T09:10:00Z",
    body_preview: "I missed the tutorial yesterday and wanted to catch up...",
    body_content:
      "Hello,\n\nI missed the tutorial yesterday because I was unwell and I am worried about falling behind. " +
      "Is there a way to catch up on what I missed this week?\n\nStudent ID: 23456789",
    is_read: false,
    has_attachments: false,
    importance: "normal",
    to_recipients: ["course.pastoral@qub.ac.uk"],
    cc_recipients: []
  },
  {
    id: "pos-03",
    subject: "Request for extension to assignment deadline",
    sender: "Carla Student",
    sender_email: "s34567890@qub.ac.uk",
    received_datetime: "2025-03-05T14:30:00Z",
    body_preview: "I am struggling to meet the current deadline...",
    body_content:
      "Dear advisor,\n\nI am struggling to meet the current deadline for my coursework. " +
      "Could I please request an extension to the due date until next Friday afternoon? " +
      "I am behind because of personal issues.\n\nStudent ID: 34567890",
    is_read: false,
    has_attachments: true,
    importance: "high",
    to_recipients: ["student.support@qub.ac.uk"],
    cc_recipients: []
  },
  {
    id: "pos-04",
    subject: "Absence from lab and late submission concerns",
    sender: "David Student",
    sender_email: "s45678901@qub.ac.uk",
    received_datetime: "2025-03-10T08:05:00Z",
    body_preview: "I was absent from the lab session and worry my report will be late...",
    body_content:
      "Hi,\n\nI was absent from the lab session on Monday and now my report will be a late submission. " +
      "I am worried this overdue work will affect my progress. Can you give me some guidance?\n\nStudent ID: 45678901",
    is_read: false,
    has_attachments: true,
    importance: "normal",
    to_recipients: ["pastoral.team@qub.ac.uk"],
    cc_recipients: []
  },
  {
    id: "pos-05",
    subject: "Struggling with stress and anxiety around exams",
    sender: "Ella Student",
    sender_email: "s56789012@qub.ac.uk",
    received_datetime: "2025-04-01T21:45:00Z",
    body_preview: "I feel very stressed and anxious about the upcoming exams...",
    body_content:
      "Hello,\n\nI feel very stressed and anxious about the upcoming exams. " +
      "I am overwhelmed and it is becoming a difficult time for me. " +
      "Could I get support from the mental health and wellbeing team?\n\nStudent ID: 56789012",
    is_read: false,
    has_attachments: false,
    importance: "high",
    to_recipients: ["wellbeing.support@qub.ac.uk"],
    cc_recipients: []
  },
  {
    id: "pos-06",
    subject: "Requesting reasonable adjustment and extra time",
    sender: "Frank Student",
    sender_email: "s67890123@qub.ac.uk",
    received_datetime: "2025-04-15T11:20:00Z",
    body_preview: "I need a reasonable adjustment and extra time for exams...",
    body_content:
      "Dear team,\n\nI have a disability and would like to discuss a reasonable adjustment for exams, " +
      "including extra time and a support plan. Are there any special arrangements that can be made for me " +
      "this term?\n\nStudent ID: 67890123",
    is_read: true,
    has_attachments: true,
    importance: "normal",
    to_recipients: ["disability.support@qub.ac.uk"],
    cc_recipients: []
  },
  {
    id: "pos-07",
    subject: "Overdue coursework and falling behind in the module",
    sender: "Grace Student",
    sender_email: "s78901234@qub.ac.uk",
    received_datetime: "2025-04-20T16:40:00Z",
    body_preview: "My coursework is overdue and I am falling behind...",
    body_content:
      "Hi,\n\nMy coursework is now overdue and I am falling behind in this module. " +
      "I am stressed and worried about my progress. Can I get some advice on how to catch up this week?\n\nStudent ID: 78901234",
    is_read: false,
    has_attachments: false,
    importance: "high",
    to_recipients: ["course.pastoral@qub.ac.uk"],
    cc_recipients: []
  },
  {
    id: "pos-08",
    subject: "No show at support meeting and anxious about it",
    sender: "Henry Student",
    sender_email: "s89012345@qub.ac.uk",
    received_datetime: "2025-05-02T10:15:00Z",
    body_preview: "I was a no show at my last support session...",
    body_content:
      "Hello,\n\nI was a no show at my last support session and I feel anxious about this. " +
      "I am having personal challenges and would like to reschedule a meeting this week if possible.\n\nStudent ID: 89012345",
    is_read: false,
    has_attachments: false,
    importance: "normal",
    to_recipients: ["pastoral.support@qub.ac.uk"],
    cc_recipients: []
  },
  {
    id: "pos-09",
    subject: "Emergency wellbeing support needed immediately",
    sender: "Iris Student",
    sender_email: "s90123456@qub.ac.uk",
    received_datetime: "2025-05-03T23:50:00Z",
    body_preview: "This is urgent, I need emergency wellbeing support...",
    body_content:
      "Hi,\n\nThis is urgent and I need emergency wellbeing support immediately. " +
      "I feel depressed and overwhelmed and do not know who to talk to tonight.\n\nStudent ID: 90123456",
    is_read: false,
    has_attachments: false,
    importance: "high",
    to_recipients: ["wellbeing@qub.ac.uk"],
    cc_recipients: []
  },
  {
    id: "pos-10",
    subject: "Skipped seminar and want to catch-up materials",
    sender: "Jack Student",
    sender_email: "s01234567@qub.ac.uk",
    received_datetime: "2025-05-10T13:05:00Z",
    body_preview: "I skipped the seminar and need catch-up resources...",
    body_content:
      "Dear tutor,\n\nI skipped the seminar on Thursday and now I am behind on the content. " +
      "Is there any catch up material or recording I can access this week?\n\nStudent ID: 01234567",
    is_read: false,
    has_attachments: false,
    importance: "normal",
    to_recipients: ["module.pastoral@qub.ac.uk"],
    cc_recipients: []
  },
  {
    id: "pos-11",
    subject: "Concern about progress and overdue assignments",
    sender: "Kelly Student",
    sender_email: "s11223344@qub.ac.uk",
    received_datetime: "2025-05-15T15:00:00Z",
    body_preview: "I am behind and my assignment is overdue...",
    body_content:
      "Hello,\n\nI am behind on my reading and one of my assignments is overdue. " +
      "I am stressed about my progress this term and would like some guidance on how to manage this.\n\nStudent ID: 11223344",
    is_read: false,
    has_attachments: true,
    importance: "normal",
    to_recipients: ["student.support@qub.ac.uk"],
    cc_recipients: []
  },
  {
    id: "pos-12",
    subject: "Personal issues affecting attendance this week",
    sender: "Liam Student",
    sender_email: "s22334455@qub.ac.uk",
    received_datetime: "2025-05-18T07:45:00Z",
    body_preview: "Personal issues have affected my attendance...",
    body_content:
      "Dear advisor,\n\nI have had personal issues that have affected my attendance this week. " +
      "I am worried because I missed two classes and I need support to catch up.\n\nStudent ID: 22334455",
    is_read: false,
    has_attachments: false,
    importance: "normal",
    to_recipients: ["pastoral.team@qub.ac.uk"],
    cc_recipients: []
  },
  {
    id: "pos-13",
    subject: "Disability support and access needs for labs",
    sender: "Mia Student",
    sender_email: "s33445566@qub.ac.uk",
    received_datetime: "2025-05-20T11:30:00Z",
    body_preview: "I want to discuss disability support and access needs...",
    body_content:
      "Hi,\n\nI would like to discuss my disability and access needs for the laboratory sessions. " +
      "Are there any special arrangements or accommodations that can be made?\n\nStudent ID: 33445566",
    is_read: true,
    has_attachments: false,
    importance: "normal",
    to_recipients: ["disability.support@qub.ac.uk"],
    cc_recipients: []
  },
  {
    id: "pos-14",
    subject: "Stress and personal challenges impacting coursework",
    sender: "Noah Student",
    sender_email: "s44556677@qub.ac.uk",
    received_datetime: "2025-05-22T19:00:00Z",
    body_preview: "Personal challenges and stress are impacting my coursework...",
    body_content:
      "Hello,\n\nI am experiencing personal challenges and a lot of stress, " +
      "which mean I am struggling with work on my coursework and other tasks. " +
      "Could I get support from the wellbeing team this week?\n\nStudent ID: 44556677",
    is_read: false,
    has_attachments: false,
    importance: "high",
    to_recipients: ["wellbeing.support@qub.ac.uk"],
    cc_recipients: []
  },
  {
    id: "pos-15",
    subject: "High anxiety before presentation on Friday",
    sender: "Olivia Student",
    sender_email: "s55667788@qub.ac.uk",
    received_datetime: "2025-05-25T20:10:00Z",
    body_preview: "I feel anxious about my presentation on Friday...",
    body_content:
      "Dear team,\n\nI feel anxious and overwhelmed about my presentation on Friday morning. " +
      "This is causing a lot of anxiety and I would like some support before then.\n\nStudent ID: 55667788",
    is_read: false,
    has_attachments: false,
    importance: "high",
    to_recipients: ["pastoral.team@qub.ac.uk"],
    cc_recipients: []
  },
  {
    id: "pos-16",
    subject: "Missed exam and emergency support",
    sender: "Paul Student",
    sender_email: "s66778899@qub.ac.uk",
    received_datetime: "2025-05-28T09:10:00Z",
    body_preview: "I missed the exam and need emergency support...",
    body_content:
      "Hello,\n\nI missed the exam on Tuesday due to a personal crisis and now I am very worried. " +
      "This feels like an emergency for me and I need support and advice on what to do.\n\nStudent ID: 66778899",
    is_read: false,
    has_attachments: false,
    importance: "high",
    to_recipients: ["student.support@qub.ac.uk"],
    cc_recipients: []
  },
  {
    id: "pos-17",
    subject: "Concern about falling behind and needing guidance",
    sender: "Quinn Student",
    sender_email: "s77889900@qub.ac.uk",
    received_datetime: "2025-06-01T13:25:00Z",
    body_preview: "I am falling behind in several modules...",
    body_content:
      "Hi,\n\nI feel I am falling behind in several modules and this is becoming a difficult time. " +
      "I would like guidance and support to plan my work for the next week.\n\nStudent ID: 77889900",
    is_read: false,
    has_attachments: false,
    importance: "normal",
    to_recipients: ["course.pastoral@qub.ac.uk"],
    cc_recipients: []
  },
  {
    id: "pos-18",
    subject: "Appointment request with counselling service",
    sender: "Ruby Student",
    sender_email: "s88990011@qub.ac.uk",
    received_datetime: "2025-06-03T10:00:00Z",
    body_preview: "I would like an appointment with the counselling service...",
    body_content:
      "Dear counselling team,\n\nI am struggling with anxiety and low mood. " +
      "Could I arrange an appointment with the counselling service this week? " +
      "I feel this is very important for my wellbeing.\n\nStudent ID: 88990011",
    is_read: false,
    has_attachments: false,
    importance: "high",
    to_recipients: ["counselling@qub.ac.uk"],
    cc_recipients: []
  },
  {
    id: "pos-19",
    subject: "Request for support plan due to disability",
    sender: "Sam Student",
    sender_email: "s99001122@qub.ac.uk",
    received_datetime: "2025-06-05T14:45:00Z",
    body_preview: "I want to set up a support plan for my disability...",
    body_content:
      "Hello,\n\nI have recently been diagnosed with a disability and would like to put a support plan in place. " +
      "Could I discuss reasonable adjustment options with you this week?\n\nStudent ID: 99001122",
    is_read: true,
    has_attachments: true,
    importance: "normal",
    to_recipients: ["disability.support@qub.ac.uk"],
    cc_recipients: []
  },
  {
    id: "pos-20",
    subject: "Overwhelmed and upset about personal issues",
    sender: "Tara Student",
    sender_email: "s00112233@qub.ac.uk",
    received_datetime: "2025-06-08T21:30:00Z",
    body_preview: "I feel overwhelmed and upset due to personal issues...",
    body_content:
      "Hi,\n\nI feel overwhelmed and upset due to personal issues at home. " +
      "This is affecting my attendance and progress, and I need support from the pastoral and wellbeing teams.\n\nStudent ID: 00112233",
    is_read: false,
    has_attachments: false,
    importance: "high",
    to_recipients: ["pastoral.team@qub.ac.uk"],
    cc_recipients: []
  }
];
