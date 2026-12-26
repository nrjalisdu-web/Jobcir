// ============================================================
//  চাকরির খবর BD — সোর্স কনফিগারেশন (একমাত্র এডিট করার ফাইল)
// ------------------------------------------------------------
//  নতুন সোর্স যোগ করতে নিচের তালিকায় শুধু এক লাইন যোগ করুন:
//  { name: "নাম", org: "প্রতিষ্ঠান", category: "সরকারি", url: "https://..." },
//  ক্যাটাগরি: সরকারি | ব্যাংক | বিশ্ববিদ্যালয় | শিক্ষা | বেসরকারি | অন্যান্য
//  strict: true দিলে শুধু নিয়োগ/আবেদন/recruitment জাতীয় লিংক নেওয়া হবে
//  (বড় নোটিশ-ভরা সাইটের জন্য ভালো)।
//
//  নিচের প্রতিটি URL ২৬ ডিসেম্বর ২০২৬-এ curl দিয়ে যাচাই করা
//  (HTTP 200 + চাকরি/নোটিশ/ক্যারিয়ার লিংক আছে)। যেগুলো যাচাইয়ে
//  পাস করেনি সেগুলো SETUP-GUIDE-BANGLA.md-তে "পরে যোগ করুন" তালিকায় আছে।
// ============================================================
const SOURCES = [
  // ---------- সরকারি ----------
  { name: "বিপিএসসি নোটিশ", org: "বাংলাদেশ সরকারি কর্ম কমিশন (BPSC)", category: "সরকারি", url: "https://bpsc.gov.bd/pages/notices/", noticeList: true },
  { name: "টেলিটক অল জবস", org: "Teletalk All Jobs (সরকারি আবেদন পোর্টাল)", category: "সরকারি", url: "https://alljobs.teletalk.com.bd/" },
  // ---------- ব্যাংক ----------
  { name: "বাংলাদেশ ব্যাংক ই-রিক্রুটমেন্ট", org: "বাংলাদেশ ব্যাংক", category: "ব্যাংক", url: "https://erecruitment.bb.org.bd/" },
  { name: "সোনালী ব্যাংক", org: "সোনালী ব্যাংক পিএলসি", category: "ব্যাংক", url: "https://www.sonalibank.com.bd/" },
  { name: "অগ্রণী ব্যাংক ক্যারিয়ার", org: "অগ্রণী ব্যাংক পিএলসি", category: "ব্যাংক", url: "https://www.agranibank.org/index.php/home/career" },
  { name: "ব্র্যাক ব্যাংক ক্যারিয়ার", org: "BRAC Bank", category: "ব্যাংক", url: "https://www.bracbank.com/en/career" },
  { name: "ডাচ্‌-বাংলা ব্যাংক", org: "Dutch-Bangla Bank", category: "ব্যাংক", url: "https://www.dutchbanglabank.com/" },
  { name: "ইস্টার্ন ব্যাংক ক্যারিয়ার", org: "Eastern Bank (EBL)", category: "ব্যাংক", url: "https://www.ebl.com.bd/career" },
  { name: "সিটি ব্যাংক ক্যারিয়ার", org: "City Bank", category: "ব্যাংক", url: "https://www.citybankplc.com/p/careers" },
  { name: "এমটিবি ক্যারিয়ার", org: "Mutual Trust Bank (MTB)", category: "ব্যাংক", url: "https://www.mutualtrustbank.com/about-us/career/" },
  { name: "প্রাইম ব্যাংক ক্যারিয়ার", org: "Prime Bank", category: "ব্যাংক", url: "https://www.primebank.com.bd/career" },
  { name: "ব্যাংক এশিয়া ক্যারিয়ার", org: "Bank Asia", category: "ব্যাংক", url: "https://www.bankasia-bd.com/about/career" },
  // ---------- বিশ্ববিদ্যালয় ----------
  { name: "জাতীয় বিশ্ববিদ্যালয়", org: "জাতীয় বিশ্ববিদ্যালয় (NU)", category: "বিশ্ববিদ্যালয়", url: "https://www.nu.ac.bd/", strict: true },
  { name: "ঢাকা বিশ্ববিদ্যালয় জবস", org: "ঢাকা বিশ্ববিদ্যালয়", category: "বিশ্ববিদ্যালয়", url: "https://jobs.du.ac.bd/", strict: true },
  { name: "রাজশাহী বিশ্ববিদ্যালয়", org: "রাজশাহী বিশ্ববিদ্যালয়", category: "বিশ্ববিদ্যালয়", url: "https://www.ru.ac.bd/", strict: true },
  { name: "চট্টগ্রাম বিশ্ববিদ্যালয় নোটিশ", org: "চট্টগ্রাম বিশ্ববিদ্যালয়", category: "বিশ্ববিদ্যালয়", url: "https://cu.ac.bd/notice/", strict: true },
  { name: "জাহাঙ্গীরনগর বিশ্ববিদ্যালয়", org: "জাহাঙ্গীরনগর বিশ্ববিদ্যালয়", category: "বিশ্ববিদ্যালয়", url: "https://juniv.edu/", strict: true },
  { name: "জগন্নাথ বিশ্ববিদ্যালয়", org: "জগন্নাথ বিশ্ববিদ্যালয়", category: "বিশ্ববিদ্যালয়", url: "https://jnu.ac.bd/", strict: true },
  // ---------- শিক্ষা ----------
  { name: "শিক্ষক বাতায়ন নোটিশ", org: "শিক্ষক বাতায়ন (teachers.gov.bd)", category: "শিক্ষা", url: "https://www.teachers.gov.bd/", strict: true },
  // ---------- বেসরকারি ----------
  { name: "বিডিজবস", org: "Bdjobs.com", category: "বেসরকারি", url: "https://bdjobs.com/h/", strict: true },
];
module.exports = { SOURCES };
