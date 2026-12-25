import Link from "next/link";
import { PageFrame } from "@/components/page-frame";
import { pageMetadata } from "@/lib/seo";
import { siteConfig } from "@/lib/site-config";

export const metadata = pageMetadata(
  "স্কারবোরো ও টরন্টোতে বাংলায় প্যারালিগাল সেবা",
  "ট্রাফিক টিকিট, ছোট অঙ্কের দাবি ও বাড়িভাড়া নিয়ে বিরোধের বিষয়ে বাংলায় কথা বলুন। স্কারবোরো থেকে টরন্টো ও জিটিএ এলাকায় সেবা দিচ্ছে ফেয়ারঅ্যাঙ্কর।",
  "/bengali/",
  "bn_CA",
);

const minutes = siteConfig.consultationMinutes.toLocaleString("bn");

export default function BengaliPage() {
  return (
    <PageFrame
      lang="bn"
      showPhone
      eyebrow="বাংলায় সেবা"
      title={
        siteConfig.notary
          ? "বাংলায় প্যারালিগাল ও নোটারি সেবা"
          : "বাংলায় প্যারালিগাল সেবা"
      }
      intro="স্কারবোরো, টরন্টো ও গ্রেটার টরন্টো এলাকায় আমরা বাংলা ও ইংরেজিতে সেবা দিই। আপনার বিষয়টি নিয়ে লাইসেন্সপ্রাপ্ত প্যারালিগাল সৈয়দ মনজুর আলীর সঙ্গে বাংলায় কথা বলতে পারেন।"
    >
      {!siteConfig.isPublic && (
        <p className="notice">
          সাইটটি এখনো পরীক্ষামূলক পর্যায়ে আছে। ফর্ম দিয়ে বার্তা পাঠানো যায় না। সরাসরি
          ফোন বা ইমেইল করুন।
        </p>
      )}
      <div className="split bengali-services">
        <div className="prose-sections">
          <section>
            <h2>ট্রাফিক টিকিট ও প্রাদেশিক আইন লঙ্ঘনের অভিযোগ</h2>
            <p>
              অতিরিক্ত গতিতে গাড়ি চালানো, লাল বাতি অমান্য করা বা লাইসেন্স ও বীমা
              সংক্রান্ত অভিযোগ নিয়ে কথা বলতে পারেন। টিকিটে কী অভিযোগ লেখা আছে এবং
              পরবর্তী তারিখ কবে, তা দেখে রাখুন।
            </p>
            <Link
              className="text-link"
              href="/services/provincial-offences/"
              lang="en"
            >
              Traffic tickets &amp; provincial offences (English) →
            </Link>
          </section>
          <section>
            <h2>পাওনা টাকা ও ব্যক্তিগত সম্পত্তির দাবি</h2>
            <p>
              কাজের টাকা বাকি আছে, চুক্তি নিয়ে বিরোধ হয়েছে বা আপনার বিরুদ্ধে দাবি
              করা হয়েছে? স্মল ক্লেইমস কোর্টে দাবি করা বা তার জবাব দেওয়ার বিষয়ে আমরা
              কীভাবে সাহায্য করতে পারি তা নিয়ে আলোচনা করুন।
            </p>
            <Link
              className="text-link"
              href="/services/small-claims/"
              lang="en"
            >
              Small Claims Court (English) →
            </Link>
          </section>
          <section>
            <h2>বাড়িওয়ালা ও ভাড়াটিয়ার মধ্যে বিরোধ</h2>
            <p>
              বকেয়া ভাড়া, মেরামত বা উচ্ছেদের নোটিশ নিয়ে বাড়িওয়ালা ও ভাড়াটিয়া
              উভয়েই যোগাযোগ করতে পারেন। শুনানির তারিখ ঠিক হয়ে থাকলে প্রথমবার কথা
              বলার সময়ই তা জানান।
            </p>
            <Link
              className="text-link"
              href="/services/landlord-tenant/"
              lang="en"
            >
              Landlord &amp; Tenant Board (English) →
            </Link>
          </section>
          {siteConfig.notary && (
            <section>
              <h2>নোটারি ও হলফনামা</h2>
              <p>
                কোনো নথি নোটারি করাতে বা হলফনামার জন্য সাহায্য লাগলে আগে ফোন করুন।
                নথির নাম এবং যে প্রতিষ্ঠান নথিটি চেয়েছে তাদের নির্দেশনা জানান। কী
                সঙ্গে আনতে হবে এবং ফি কত, তা জেনে নিন।
              </p>
              <Link className="text-link" href="/services/notary/" lang="en">
                Notary services &amp; affidavits (English) →
              </Link>
            </section>
          )}
        </div>
        <aside className="side-note">
          <h2>বাংলায় কথা বলতে চান?</h2>
          <p>
            প্রথম {minutes} মিনিটের পরামর্শ বিনামূল্যে। ফোনে, ভিডিও কলে বা আগে থেকে
            সময় নিয়ে অফিসে কথা বলতে পারেন।
          </p>
          <p>
            ইমেইল বা মেসেজে গোপন তথ্য, পরিচয়পত্রের নম্বর বা নথি পাঠাবেন না। কীভাবে
            নিরাপদে নথি পাঠাবেন তা জানতে আগে ফোন করুন।
          </p>
          <Link className="text-link" href="/disclaimer/" lang="en">
            Legal disclaimer (English) →
          </Link>
          {siteConfig.email && (
            <a
              className="text-link"
              lang="en"
              href={`mailto:${siteConfig.email}`}
            >
              {siteConfig.email}
            </a>
          )}
          <h3>অফিসের ঠিকানা ও সময়</h3>
          <p lang="en">{siteConfig.address}</p>
          <p>
            প্রতিদিন সকাল ৯টা থেকে বিকেল ৫টা পর্যন্ত। আসার আগে সময় ঠিক করে নিন।
          </p>
          <h3>ফি কত?</h3>
          <p>
            আমাদের ফি প্রতি ঘণ্টায় {siteConfig.hourlyRate}। চাইলে কাজ শুরুর আগেই পুরো
            কাজের জন্য একটি নির্দিষ্ট ফি ঠিক করে নিতে পারেন। প্রযোজ্য কর ও অন্যান্য খরচ
            আলাদা।
          </p>
          <Link className="text-link" href="/fees/" lang="en">
            Fees and expenses (English) →
          </Link>
        </aside>
      </div>
      <p className="notice mt-10">
        শুধু যোগাযোগ করলেই আমরা আপনার পক্ষে কাজ করার দায়িত্ব নিই না। কোনো সময়সীমাও
        বাড়ে না।
      </p>
    </PageFrame>
  );
}
