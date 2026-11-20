export type CoverLetterResult = {
  language: string;
  contact: {
    fullName: string;
    phone: string;
    email: string;
  };
  jobTitle: string;
  companyName: string;
  applicationTitle: string;
  body: string;
};

export type CoverLetterPdfRequest = CoverLetterResult & {
  date: string;
};