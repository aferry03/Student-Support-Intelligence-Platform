import type { IncomingEmail } from "../src/hybrid-scorer.js";

export const NEGATIVE_SAMPLE_EMAILS: IncomingEmail[] = [
  {
    id: "neg-01",
    subject: "Café menu update for the new term",
    sender: "Campus Café",
    sender_email: "cafe@qub.ac.uk",
    received_datetime: "2025-01-10T10:00:00Z",
    body_preview: "We are delighted to share our new menu for the term...",
    body_content:
      "We are delighted to share our new menu for the term. " +
      "There are new vegetarian options and a wider range of desserts. " +
      "You can see the full list on our website.",
    is_read: true,
    has_attachments: false,
    importance: "normal",
    to_recipients: ["student.list@qub.ac.uk"],
    cc_recipients: []
  },
  {
    id: "neg-02",
    subject: "Library opening hours information",
    sender: "University Library",
    sender_email: "library@qub.ac.uk",
    received_datetime: "2025-01-11T08:30:00Z",
    body_preview: "This message outlines the current opening hours...",
    body_content:
      "This message outlines the current opening hours for the central library. " +
      "Details are posted on the library homepage along with contact information.",
    is_read: true,
    has_attachments: false,
    importance: "normal",
    to_recipients: ["all.students@qub.ac.uk"],
    cc_recipients: []
  },
  {
    id: "neg-03",
    subject: "Invitation to student art exhibition",
    sender: "Arts Society",
    sender_email: "artsoc@qub.ac.uk",
    received_datetime: "2025-01-15T17:00:00Z",
    body_preview: "You are invited to attend our student art exhibition...",
    body_content:
      "You are invited to attend our student art exhibition at the campus gallery. " +
      "There will be paintings, photography and sculpture by students from various courses.",
    is_read: false,
    has_attachments: true,
    importance: "normal",
    to_recipients: ["student.list@qub.ac.uk"],
    cc_recipients: []
  },
  {
    id: "neg-04",
    subject: "Newsletter from the careers service",
    sender: "Careers Service",
    sender_email: "careers@qub.ac.uk",
    received_datetime: "2025-01-18T13:20:00Z",
    body_preview: "Our newsletter contains information about events and resources...",
    body_content:
      "Our newsletter contains information about employer presentations and resources. " +
      "You can follow our social media pages for updates.",
    is_read: false,
    has_attachments: false,
    importance: "normal",
    to_recipients: ["all.students@qub.ac.uk"],
    cc_recipients: []
  },
  {
    id: "neg-05",
    subject: "Discount offer at the campus bookshop",
    sender: "Campus Bookshop",
    sender_email: "bookshop@qub.ac.uk",
    received_datetime: "2025-01-20T09:45:00Z",
    body_preview: "We are running a discount on selected items...",
    body_content:
      "We are running a discount on selected items in the campus bookshop. " +
      "Textbooks, stationery and merchandise are included in this promotion.",
    is_read: false,
    has_attachments: true,
    importance: "normal",
    to_recipients: ["student.offers@qub.ac.uk"],
    cc_recipients: []
  },
  {
    id: "neg-06",
    subject: "IT services maintenance notice",
    sender: "IT Services",
    sender_email: "itservices@qub.ac.uk",
    received_datetime: "2025-01-22T06:00:00Z",
    body_preview: "There will be scheduled maintenance for several systems...",
    body_content:
      "There will be scheduled maintenance for several systems. " +
      "During this period, access to some online tools may be interrupted.",
    is_read: true,
    has_attachments: false,
    importance: "normal",
    to_recipients: ["all.staff@qub.ac.uk"],
    cc_recipients: []
  },
  {
    id: "neg-07",
    subject: "Confirmation of room booking",
    sender: "Room Bookings",
    sender_email: "rooms@qub.ac.uk",
    received_datetime: "2025-01-23T11:10:00Z",
    body_preview: "Your room booking has been recorded in the system...",
    body_content:
      "Your room booking has been recorded in the system. " +
      "Details of the location and time are included in the attached document.",
    is_read: true,
    has_attachments: true,
    importance: "normal",
    to_recipients: ["staff.member@qub.ac.uk"],
    cc_recipients: []
  },
  {
    id: "neg-08",
    subject: "Alumni newsletter",
    sender: "Alumni Office",
    sender_email: "alumni@qub.ac.uk",
    received_datetime: "2025-01-25T15:30:00Z",
    body_preview: "Our alumni newsletter shares stories and news...",
    body_content:
      "Our alumni newsletter shares stories, profiles and news from former students. " +
      "You can read the full edition on our website.",
    is_read: false,
    has_attachments: false,
    importance: "normal",
    to_recipients: ["alumni.list@qub.ac.uk"],
    cc_recipients: []
  },
  {
    id: "neg-09",
    subject: "Sports centre membership update",
    sender: "Sports Centre",
    sender_email: "sports@qub.ac.uk",
    received_datetime: "2025-01-27T12:50:00Z",
    body_preview: "We have updated our membership options...",
    body_content:
      "We have updated our membership options at the sports centre. " +
      "There are new pricing structures and additional facilities.",
    is_read: false,
    has_attachments: false,
    importance: "normal",
    to_recipients: ["student.list@qub.ac.uk"],
    cc_recipients: []
  },
  {
    id: "neg-10",
    subject: "Faculty research highlights",
    sender: "Faculty Office",
    sender_email: "faculty.office@qub.ac.uk",
    received_datetime: "2025-01-29T09:00:00Z",
    body_preview: "This message highlights recent research activity...",
    body_content:
      "This message highlights recent research activity within the faculty. " +
      "Several projects have received recognition from external organisations.",
    is_read: true,
    has_attachments: true,
    importance: "normal",
    to_recipients: ["research.list@qub.ac.uk"],
    cc_recipients: []
  },
  {
    id: "neg-11",
    subject: "Thank you for attending the open day",
    sender: "Admissions Office",
    sender_email: "admissions@qub.ac.uk",
    received_datetime: "2025-02-01T16:20:00Z",
    body_preview: "Thank you for attending the recent open day event...",
    body_content:
      "Thank you for attending the recent open day event. " +
      "We appreciate your interest and hope you enjoyed the activities.",
    is_read: true,
    has_attachments: false,
    importance: "normal",
    to_recipients: ["visitor@example.com"],
    cc_recipients: []
  },
  {
    id: "neg-12",
    subject: "Online survey invitation",
    sender: "Survey Team",
    sender_email: "surveys@qub.ac.uk",
    received_datetime: "2025-02-03T08:10:00Z",
    body_preview: "You are invited to take part in an online survey...",
    body_content:
      "You are invited to take part in an online survey about campus services. " +
      "Your responses are anonymous and will be used to improve resources.",
    is_read: false,
    has_attachments: false,
    importance: "normal",
    to_recipients: ["student.list@qub.ac.uk"],
    cc_recipients: []
  },
  {
    id: "neg-13",
    subject: "Conference call for papers",
    sender: "Conference Committee",
    sender_email: "conference@qub.ac.uk",
    received_datetime: "2025-02-05T13:30:00Z",
    body_preview: "We invite submissions for our upcoming conference...",
    body_content:
      "We invite submissions for our upcoming conference on digital innovation. " +
      "Authors may submit abstracts using the online portal.",
    is_read: false,
    has_attachments: true,
    importance: "normal",
    to_recipients: ["academic.list@qub.ac.uk"],
    cc_recipients: []
  },
  {
    id: "neg-14",
    subject: "Research seminar recording now online",
    sender: "Research Office",
    sender_email: "research@qub.ac.uk",
    received_datetime: "2025-02-07T11:40:00Z",
    body_preview: "The recording of the recent seminar is now online...",
    body_content:
      "The recording of the recent seminar is now online. " +
      "You can watch it by logging into the internal portal and navigating to the seminars section.",
    is_read: true,
    has_attachments: false,
    importance: "normal",
    to_recipients: ["staff.list@qub.ac.uk"],
    cc_recipients: []
  },
  {
    id: "neg-15",
    subject: "Music society concert announcement",
    sender: "Music Society",
    sender_email: "music.soc@qub.ac.uk",
    received_datetime: "2025-02-09T18:00:00Z",
    body_preview: "The music society will host a concert at the hall...",
    body_content:
      "The music society will host a concert at the main hall. " +
      "Performances will include orchestral pieces and contemporary arrangements.",
    is_read: false,
    has_attachments: true,
    importance: "normal",
    to_recipients: ["music.members@qub.ac.uk"],
    cc_recipients: []
  },
  {
    id: "neg-16",
    subject: "Reminder about campus recycling",
    sender: "Sustainability Team",
    sender_email: "green@qub.ac.uk",
    received_datetime: "2025-02-11T07:30:00Z",
    body_preview: "This is a reminder about recycling facilities on campus...",
    body_content:
      "This is a reminder about recycling facilities on campus. " +
      "Please place items in the correct containers to reduce waste.",
    is_read: true,
    has_attachments: false,
    importance: "normal",
    to_recipients: ["all.students@qub.ac.uk"],
    cc_recipients: []
  },
  {
    id: "neg-17",
    subject: "Update about parking arrangements",
    sender: "Estates Department",
    sender_email: "estates@qub.ac.uk",
    received_datetime: "2025-02-13T09:15:00Z",
    body_preview: "We have updated the information about parking areas...",
    body_content:
      "We have updated the information about parking areas around campus. " +
      "Signs have been placed at each entrance to indicate the designated zones.",
    is_read: true,
    has_attachments: false,
    importance: "normal",
    to_recipients: ["all.staff@qub.ac.uk"],
    cc_recipients: []
  },
  {
    id: "neg-18",
    subject: "Catering feedback form",
    sender: "Catering Team",
    sender_email: "catering@qub.ac.uk",
    received_datetime: "2025-02-15T10:50:00Z",
    body_preview: "We invite you to complete a feedback form...",
    body_content:
      "We invite you to complete a feedback form about catering outlets on campus. " +
      "Your comments will be reviewed by the catering management team.",
    is_read: false,
    has_attachments: false,
    importance: "normal",
    to_recipients: ["student.list@qub.ac.uk"],
    cc_recipients: []
  },
  {
    id: "neg-19",
    subject: "Campus map update",
    sender: "Information Desk",
    sender_email: "info@qub.ac.uk",
    received_datetime: "2025-02-17T14:05:00Z",
    body_preview: "The campus map has been updated with new buildings...",
    body_content:
      "The campus map has been updated with new buildings and pathways. " +
      "You can download the latest version from the information web page.",
    is_read: true,
    has_attachments: true,
    importance: "normal",
    to_recipients: ["visitors@qub.ac.uk"],
    cc_recipients: []
  },
  {
    id: "neg-20",
    subject: "Invitation to photography competition",
    sender: "Photography Club",
    sender_email: "photo.club@qub.ac.uk",
    received_datetime: "2025-02-19T16:25:00Z",
    body_preview: "The photography club invites submissions to a competition...",
    body_content:
      "The photography club invites submissions to a competition focused on campus life. " +
      "Entries will be displayed in the gallery at the end of the term.",
    is_read: false,
    has_attachments: true,
    importance: "normal",
    to_recipients: ["photo.members@qub.ac.uk"],
    cc_recipients: []
  },
  {
    id: "neg-21",
    subject: "New features in the student app",
    sender: "Digital Services",
    sender_email: "apps@qub.ac.uk",
    received_datetime: "2025-02-21T09:35:00Z",
    body_preview: "We have released new features in the student app...",
    body_content:
      "We have released new features in the student app. " +
      "These include navigation tools and access to several online services.",
    is_read: true,
    has_attachments: false,
    importance: "normal",
    to_recipients: ["app.users@qub.ac.uk"],
    cc_recipients: []
  },
  {
    id: "neg-22",
    subject: "Invitation to volunteer fair",
    sender: "Volunteer Centre",
    sender_email: "volunteer@qub.ac.uk",
    received_datetime: "2025-02-23T13:00:00Z",
    body_preview: "You are invited to attend the volunteer fair...",
    body_content:
      "You are invited to attend the volunteer fair at the main hall. " +
      "Local organisations will present opportunities for students.",
    is_read: false,
    has_attachments: true,
    importance: "normal",
    to_recipients: ["student.list@qub.ac.uk"],
    cc_recipients: []
  },
  {
    id: "neg-23",
    subject: "Student theatre production announcement",
    sender: "Drama Society",
    sender_email: "drama.soc@qub.ac.uk",
    received_datetime: "2025-02-25T18:45:00Z",
    body_preview: "The drama society is presenting a new production...",
    body_content:
      "The drama society is presenting a new production at the campus theatre. " +
      "Tickets can be reserved through the society webpage.",
    is_read: false,
    has_attachments: false,
    importance: "normal",
    to_recipients: ["drama.members@qub.ac.uk"],
    cc_recipients: []
  },
  {
    id: "neg-24",
    subject: "Health and safety information update",
    sender: "Health and Safety",
    sender_email: "hs@qub.ac.uk",
    received_datetime: "2025-02-27T08:20:00Z",
    body_preview: "We have updated our general information booklet...",
    body_content:
      "We have updated our general information booklet for health and safety on campus. " +
      "Please review the document on the official web page.",
    is_read: true,
    has_attachments: true,
    importance: "normal",
    to_recipients: ["all.staff@qub.ac.uk"],
    cc_recipients: []
  },
  {
    id: "neg-25",
    subject: "Summer accommodation information",
    sender: "Accommodation Office",
    sender_email: "accommodation@qub.ac.uk",
    received_datetime: "2025-03-01T10:15:00Z",
    body_preview: "Information about summer accommodation is now online...",
    body_content:
      "Information about summer accommodation is now online. " +
      "Students can read about prices and options on the accommodation website.",
    is_read: false,
    has_attachments: false,
    importance: "normal",
    to_recipients: ["student.list@qub.ac.uk"],
    cc_recipients: []
  },
  {
    id: "neg-26",
    subject: "Invitation to language taster sessions",
    sender: "Language Centre",
    sender_email: "languages@qub.ac.uk",
    received_datetime: "2025-03-03T14:40:00Z",
    body_preview: "The language centre offers taster sessions...",
    body_content:
      "The language centre offers taster sessions in several languages. " +
      "Participants can sign up through the online form.",
    is_read: false,
    has_attachments: true,
    importance: "normal",
    to_recipients: ["student.list@qub.ac.uk"],
    cc_recipients: []
  },
  {
    id: "neg-27",
    subject: "Student union event calendar",
    sender: "Students' Union",
    sender_email: "su@qub.ac.uk",
    received_datetime: "2025-03-05T12:05:00Z",
    body_preview: "The students' union has released its event calendar...",
    body_content:
      "The students' union has released its event calendar. " +
      "Activities include performances, fairs and social gatherings.",
    is_read: false,
    has_attachments: true,
    importance: "normal",
    to_recipients: ["student.list@qub.ac.uk"],
    cc_recipients: []
  },
  {
    id: "neg-28",
    subject: "Campus photography guidelines",
    sender: "Communications Office",
    sender_email: "communications@qub.ac.uk",
    received_datetime: "2025-03-07T09:25:00Z",
    body_preview: "We have published guidelines about photography on campus...",
    body_content:
      "We have published guidelines about photography on campus. " +
      "These cover use of images in promotional material.",
    is_read: true,
    has_attachments: false,
    importance: "normal",
    to_recipients: ["all.staff@qub.ac.uk"],
    cc_recipients: []
  },
  {
    id: "neg-29",
    subject: "Invitation to coding club session",
    sender: "Coding Club",
    sender_email: "coding.club@qub.ac.uk",
    received_datetime: "2025-03-09T17:10:00Z",
    body_preview: "The coding club invites you to a session on web development...",
    body_content:
      "The coding club invites you to a session on web development. " +
      "Participants will experiment with simple projects using modern tools.",
    is_read: false,
    has_attachments: false,
    importance: "normal",
    to_recipients: ["coding.members@qub.ac.uk"],
    cc_recipients: []
  },
  {
    id: "neg-30",
    subject: "Notice about landscaping work",
    sender: "Estates Department",
    sender_email: "estates@qub.ac.uk",
    received_datetime: "2025-03-11T08:55:00Z",
    body_preview: "There will be landscaping work around the grounds...",
    body_content:
      "There will be landscaping work around the grounds. " +
      "Some pathways may be redirected while this takes place.",
    is_read: true,
    has_attachments: false,
    importance: "normal",
    to_recipients: ["all.students@qub.ac.uk"],
    cc_recipients: []
  }
];
