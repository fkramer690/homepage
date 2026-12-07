---
title: "Salesforce Release Schedule and What IT Checks Each Time"
metaTitle: "Salesforce release schedule: Spring '27 dates and 6 checks"
description: "Spring '27: sandbox preview January 8, production January 16 to February 20 by instance. The three releases a year and the six checks IT runs before each one."
pubDate: 2026-11-06
updatedDate: 2026-12-07
lang: en
slug: salesforce-release-schedule-what-it-checks
translationKey: salesforce-release-schedule
topic: devops
categories: [devops]
tags: [Salesforce release, release notes, sandbox preview, release schedule, release updates, IT leadership]
takeaways:
  - "Salesforce schedules three releases a year for February, June and October. Depending on the instance, production upgrades can start the month before."
  - "According to Salesforce, the sandbox preview starts four to five weeks before the release. Orgs in the first production wave have much less time."
  - "For Spring '27, the sandbox preview starts on January 8, 2027. Production follows on January 16, February 6 or February 20, depending on the instance."
  - "Each release needs six checks with an owner: release notes, release updates, a regression test, interfaces, communication and a post-upgrade check."
faq:
  - q: "How often does Salesforce release?"
    a: "Three times a year. Salesforce schedules the releases for February, June and October. Depending on the instance, production upgrades can start as early as January, May or September."
  - q: "When are the Salesforce release notes published?"
    a: "Salesforce announces the date for each release separately. For Winter '27, the release notes were published on August 19, 2026, 16 days before the first production weekend on September 4."
  - q: "What is the Salesforce sandbox preview?"
    a: "Sandboxes on preview instances receive the new release before production, according to Salesforce usually four to five weeks before the release. This lets you test your own configuration against the release. Whether a sandbox is on preview depends on its instance; check the release type in Setup before you decide on a refresh."
  - q: "When is Salesforce Spring '27?"
    a: "The sandbox preview starts on January 8, 2027, according to the Salesforce Sandbox Preview Guide. The Trust maintenance calendar lists three production weekends: January 16, February 6 and February 20, 2027. Which one applies depends on your org's instance."
draft: false
---

Salesforce rolls out a major release three times a year, and you do not set the timing yourself. Salesforce schedules the releases for February, June and October, and depending on the instance, production upgrades can start the month before. For IT leaders, the schedule sets the rhythm for six checks: release notes, release updates, a regression test in a preview sandbox, interfaces and installed packages, communication to the business and a check after the upgrade. This article shows the sequence using Winter '27, explains what each check should deliver and lists the dates you need to prepare for Spring '27 now.

## How does a Salesforce release work?

According to the [Salesforce FAQ on the release schedule](https://help.salesforce.com/s/articleView?id=005224913&language=en_US&type=1), new features are delivered three times a year with the Spring, Summer and Winter releases. Salesforce schedules upgrades in maintenance windows for each instance, generally at off-peak times and at weekends. Salesforce publishes the maintenance schedule one year in advance.

The sequence is similar for each release, although dates and lead times vary. For Winter '27, it looked like this according to the [Salesforce Admin blog](https://admin.salesforce.com/blog/2026/admin-winter-27-release-countdown):

```zeitleiste
2026-08-13 | Sign-up for pre-release orgs
2026-08-19 | Release notes published
2026-08-27 | Sandbox refresh cutoff
2026-08-28 | Sandbox preview begins
2026-09-04 | First production instances, more on October 2 and 9
```

So there were about seven weeks between the publication of the release notes and the last production date, but just over two weeks for the first instances. If you review the changes only after your production date, there is no buffer left.

## Use a preview sandbox to test your configuration on the next release

Salesforce offers several ways to see a release early, and they serve different purposes. The deciding question is whether your own configuration works on the new release.

```tabelle
title: Three environments around a Salesforce release
columns: Environment | What it contains | What it is for
Pre-release org | Empty Developer Edition on the new release | Getting to know new features, deciding on a pilot
Preview sandbox | Your configuration on the new release, data depending on sandbox type | Testing your flows, rules, interfaces and partner components *
Sandbox on the current release | Your configuration on the production release | Ongoing development and hotfixes against production
note: Only the preview sandbox shows how the release affects your own configuration. The pre-release org is for architects and product owners.
```

Which release a sandbox receives depends on its instance. According to the [sandbox preview instructions](https://help.salesforce.com/s/articleView?id=000391927&type=1&language=en_US), sandboxes on preview instances are upgraded early, for Winter '27 on August 28 and 29. Sandboxes on other instances remain on the old release and are upgraded with production. Your production org is also hosted on an instance with its own date, listed in the maintenance calendar on Salesforce Trust.

So first check the release type of every sandbox in Setup. Often no refresh is needed. If a refresh is needed, it has to be completed before the cutoff, not just started. Because it replaces the sandbox's current content, save sandbox-only data and configuration beforehand. Keep at least one sandbox on a preview instance. If development or hotfixes have to continue against production, plan a second one on the current release.

If partners develop for you, the agreement should state who runs the tests in the preview sandbox and when the results are due. Without an explicit owner and deadline, testing remains incomplete or is duplicated by different partners.

## Which checks should IT leaders require for each release?

Each check needs an owner, a date and a result that IT leaders can ask for:

```tabelle
title: Six checks per release
columns: Check | When · who | Result you can see
Release notes | week 1 · architect | List of changes with impact on the products in use
Release updates | weeks 1 to 2 · admin | Status and deadlines checked, test runs planned
Regression test | weeks 2 to 4 · team and key users | Core processes run in the preview sandbox, open risks known *
Interfaces | weeks 2 to 4 · integration | Both sides of key interfaces and packages tested, confirmed by their owners
Communication | before production · product owner | Plan for business and service partners approved
After the upgrade | production weekend · operations | Smoke test passed, monitoring in place, release accepted
note: Nobody has to read all the release notes, but every check needs an owner and a date.
```

For the **release notes**, filter by the products the org actually uses. Then mark three kinds of change: what users will see, what could break your own customisations and what is being switched off. An example for the pipeline is in [Salesforce Winter '27: what changes for your pipeline](/en/blog/salesforce-winter-27-what-changes-for-your-pipeline/).

**Release updates** in Setup show platform changes that may require action by your team before Salesforce enforces them. Check the enforcement status and the date by which you have to complete the steps, and use the test run in a sandbox where Salesforce offers one. Dates can shift, so check again shortly before the production upgrade.

In the **regression test**, the processes that matter are those through which the company generates revenue or serves customers. For manufacturers, these are usually process chains across several systems: from quote to ERP order, from the installed base via a service case to a work order, spare parts with an availability check, and the technician app that also has to work offline. Keep the test cases from release to release, so the next run can be completed more quickly. Automated tests for the most important flows are worthwhile here, because they run three times a year against a release you did not build yourself. The mobile app in field service has its own rhythm, which I describe in [Field Service app updates: test every version](/en/blog/field-service-mobile-app-updates-testing/).

For **interfaces**, check API versions, logins, connected apps and installed packages with the owners of the connected systems and the package vendors.

For **communication**, a forwarded email from Salesforce is rarely enough. What the business needs to know is described in [communicating Salesforce releases to the business](/en/blog/salesforce-release-communication-business/).

## Salesforce releases need their own path in your release governance

Salesforce's releases belong in your release governance, but they need their own path: the date is set by Salesforce, and your team can neither stop nor roll back the platform upgrade. In one program, I established the release process. At first, I reviewed every pull request. Once the process was stable, I handed it over to an internal colleague.

The same principle works for Salesforce releases: owners, dates and decision points instead of an ad hoc event every four months. Put the three releases into your release planning as fixed dates. Do not schedule your own risky deployments during the upgrade weekend or before the smoke test after it is complete, and capture a baseline before the upgrade. That makes changes easier to compare and narrows down possible causes when something fails. [DORA metrics for Salesforce](/en/blog/dora-metrics-salesforce-releases/) help measure throughput and instability of your own delivery over time. I describe how I set up release processes with clients under [DevOps and release management](/en/services/devops-release-management/).

## Spring '27: preview on 8 January, production from 16 January

As of November 6, 2026, the [Salesforce Sandbox Preview Guide](https://sandbox-preview-prd-24f76e67b11e.herokuapp.com/) names January 8, 2027 as the start of the Spring '27 preview. The [maintenance calendar on Trust](https://status.salesforce.com/) lists three production weekends.

```zeitleiste
2027-01-08 | Sandbox preview begins
2027-01-16 | First production instances
2027-02-06 | Second production weekend
2027-02-20 | Third production weekend
```

The first wave needs the earliest preparation: orgs that are upgraded on January 16 have only eight days between the start of the preview and production, and those days follow the Christmas holidays. Salesforce has not yet announced the date of the release notes or the sandbox refresh cutoff.

To find out which of the three weekends applies to your org, complete two steps. First, look up the instance in Setup under Company Information:

![Salesforce Setup, Company Information page (German UI): the Instance field shows DEU90, highlighted in red](../../../assets/blog/salesforce-instanz-setup-en.png)

Then open the instance page on [Salesforce Trust](https://status.salesforce.com/) and switch to the Maintenances tab. It lists every major release with its date:

![Salesforce Trust, instance DEU90, Maintenances tab: Winter '27 Major Release resolved on October 10, 2026, Spring '27 Major Release confirmed for February 20, 2027, both highlighted in red](../../../assets/blog/trust-wartungskalender-en.png)

In this example, the org on DEU90 is in the last wave and receives Spring '27 on February 20. For release planning, that is the relevant date, not the first production weekend.

## Fix the sandbox plan for Spring '27 in December

First, look up your production instance in Setup and the corresponding release date on Trust, so you know whether you are in the January wave. Then decide in December which sandbox moves to the preview for Spring '27 and which stays on the current release. Check each sandbox's release type in Setup, confirm the recommended action for its instance in the Sandbox Preview Guide and plan a refresh only where it is needed. Name an owner for each of the six checks and add the dates to the team calendar as soon as Salesforce announces the release notes.
