import React from 'react';

export function Legal() {
  return (
    <div className="container mx-auto py-24 px-4 md:px-8 max-w-4xl">
      <h1 className="text-4xl font-black tracking-tighter mb-8 uppercase">Legal Information</h1>
      <div className="prose prose-slate max-w-none space-y-12">
        <section>
          <h2 className="text-2xl font-bold mb-4">Privacy Policy</h2>
          <p className="text-muted-foreground leading-relaxed">
            Your privacy is important to us. This policy outlines how we collect, use, and protect your data 
            when you use the SandTrack platform. We only collect information necessary for the management 
            of sand harvesting sites and community reporting.
          </p>
        </section>
        <section>
          <h2 className="text-2xl font-bold mb-4">Terms of Service</h2>
          <p className="text-muted-foreground leading-relaxed">
            By using SandTrack, you agree to comply with all local and national regulations regarding 
            sand harvesting and environmental protection. Unauthorized access to administrative areas 
            is strictly prohibited.
          </p>
        </section>
      </div>
    </div>
  );
}
