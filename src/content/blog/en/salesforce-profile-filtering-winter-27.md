---
title: "Salesforce profile filtering can break cross-user checks"
metaTitle: "Salesforce Profile Filtering in Winter '27: What to Test"
description: "Since Winter '27, Salesforce profile filtering hides other users' profile names. Which routing, rules and integrations to test and what replaces them."
pubDate: 2026-12-07
lang: en
slug: salesforce-profile-filtering-winter-27
translationKey: salesforce-profile-filtering
topic: security
categories: [architecture, field-service]
tags: [Profile Filtering, Permissions, Winter '27, Release Updates, Flows, Field Service]
takeaways:
  - "Checks on the running user's own profile keep working. Logic that reads the profile of an owner, creator or approver is the part to test."
  - "Admins hold a permission that bypasses the filter, so an admin test can pass while a dispatcher or dealer user gets a different result."
  - "Routing, approvals and validations that read other users' profiles come first, because a wrong result there changes business data."
  - "Choose the replacement by the question: a custom permission for rights, the service resource for Field Service roles, a maintained field for org units."
faq:
  - q: "What is Salesforce profile filtering?"
    a: "Profile filtering is a security setting that lets users see only their own profile name. Users who hold View All Profiles or one of seven other administrative permissions still see every profile name. Salesforce made the release update available in Summer '26 and enforced it with Winter '27."
  - q: "Which permissions bypass profile filtering?"
    a: "View All Profiles, Customize Application, Manage Users, Manage Profiles and Permission Sets, Create and Set Up Experiences, Manage Customer Users, Manage External Users and Delegated External User Administrator. A user with any one of them sees all profile names."
  - q: "Does profile filtering affect $Profile.Name in validation rules?"
    a: "Not when the rule checks the running user's own profile, because every user can still see their own profile name. Rules that compare the profile of the record owner or another user are the ones to test."
  - q: "Can I turn profile filtering off?"
    a: "Yes. Salesforce Help describes the Profile Filtering setting under User Management Settings as on by default and possible to disable, which makes all profile names visible to everyone again. I would use that only as a short, approved emergency measure while the affected process is fixed, with a date to switch it back on."
draft: false
---

With Winter '27, Salesforce enforced the release update that turns on profile filtering by default: users see only their own profile name unless they hold View All Profiles or one of seven other administrative permissions. Checks on the running user's own profile keep working. At risk is logic that reads the profile name of another user, such as a flow that routes cases by the owner's profile or a validation rule that compares the creator's profile. Salesforce does not document how each kind of automation behaves, so test the business-critical cases now with a dispatcher or dealer user, not with an admin.

## What changed for profile names with Winter '27?

Profile filtering limits who can see profile names in an org. The [release note on profile filtering](https://help.salesforce.com/s/articleView?id=release-notes.rn_permissions_profile_filtering_enforced.htm&language=en_US&type=5) says the release update was available from Summer '26 and is enforced in Winter '27, in Lightning Experience and Salesforce Classic. According to the [Salesforce admin blog's release countdown](https://admin.salesforce.com/blog/2026/admin-winter-27-release-countdown), the production upgrades ran on 4 September, 2 October and 9 October 2026, depending on the instance. The date for your instance is listed on Salesforce Trust under maintenance.

The [Salesforce Help page on profile filtering](https://help.salesforce.com/s/articleView?id=users_profiles_filtering.htm&language=en_US&type=5) describes the setting under User Management Settings as on by default and possible to disable. It also lists the permissions that still show every profile name:

```tabelle
title: Permissions that show all profile names
columns: Permission | Area | Typical reason to grant
View All Profiles | Profiles | Named roles that need profile names, such as people who maintain login flows *
Customize Application | Setup | Configuring the application
Manage Users | Users | User administration
Manage Profiles and Permission Sets | Profiles | Maintaining profiles and permission sets
Create and Set Up Experiences | Portals | Setting up portals
Manage Customer Users | Portals | Delegated administration of customer portal users
Manage External Users | Portals | Delegated administration of partner portal users
Delegated External User Administrator | Portals | Dealers or partners who manage their own portal users
note: Source: Salesforce Help, Limit Profile Details to Required Users. A user with any one of these permissions sees all profile names.
```

The same Help page names places where profile names stay visible, for example the Setup Audit Trail for users with View Setup and Configuration, and the wizard steps that assign tabs and record types to profiles. One restriction is easy to miss: with profile filtering on, only users with View All Profiles can create or edit login flows.

## Which logic reads another user's profile name?

Reading your own profile is not the problem. A validation rule that lets only internal sales change a price, and checks the running user's profile for that, still sees the name. The risk lies in logic that looks at a different user: the owner of a case, the creator of a work order, the approver of a discount or a list of users. Salesforce does not describe, context by context, what such logic receives under profile filtering. The maintainers of the open source tool Jetstream reported in a [pull request on GitHub](https://github.com/jetstreamapp/jetstream/pull/2173) that queries on profile-owned permission sets returned no profile for every profile except the user's own. That is one observed case, not a rule for every flow, formula or query.

So treat each place as a test case and sort it by what a wrong result would change:

```tabelle
title: Where to test, by business impact
columns: Logic | What can go wrong | Priority
Routing by the owner's profile | Case or work order takes a different path or the flow fails | Critical *
Approval or validation on another user's profile | Rule behaves differently, data saves or is blocked unexpectedly | Critical *
Integration or managed package that maps users by profile | Users are created or assigned in the wrong way | High
Display of another user's profile name | Field, list or component shows a different value | Medium
Check on the running user's own profile | Not affected by profile filtering | Low
note: Results depend on how the logic handles a missing value: an empty field, a default branch, an empty query result or a runtime error are all possible. Only a test with the real running user shows which.
```

Integrations deserve their own look. An integration user on a minimum-access profile may lack all eight permissions; check what it holds through permission sets and groups. If your middleware or ERP connector maps Salesforce users by profile name, for example to decide which users are created as technicians in the ERP, ask the vendor or your integration team how the mapping behaves since Winter '27.

## Why an admin test can miss the problem

A tester who holds Customize Application, Manage Users or another of the eight permissions is not affected by the filter. Most admins hold at least one of them. When an admin tests, the case lands in the right queue, the validation rule fires, and the test is green. The dispatcher, the service agent or the dealer in the partner portal usually holds none of the eight permissions, and they are the users whose records may be processed differently.

```hinweis achtung
Test with the users who run the logic in daily work: a dispatcher, a technician in the Field Service mobile app, a service agent and a dealer user in the portal. Check the result on the record, such as queue, owner and status, not only whether it saves.
```

Because Winter '27 is already live, the order matters. Check the critical processes first. If one of them behaves wrongly, contain it at once, for example with a manual check by the dispatchers. If an integration user needs View All Profiles, grant it only after a test has shown that profile filtering is the cause. It goes to that one user only, with an end date, and only after you have checked which additional data the interface then exports. If disabling profile filtering is the only quick option, have security approve it as a time-limited exception with a date to switch it back on. Then plan the structural fix.

## Choose the replacement by what the logic means

A profile name is a fragile switch for business logic, especially for routing, organizational roles and checks on other users. Profiles get renamed, cloned per country or merged when rights are moved into permission sets, as I recommend in the article on the [Salesforce permission concept with permission sets](/en/blog/salesforce-permission-concept-permission-sets/). Profile filtering only makes the weakness visible. The replacement depends on what the profile name stood for:

```tabelle
title: What replaces the profile name
columns: The logic asks about | Replacement | Note
A right of the running user | Custom permission in a permission set * | Answers only for the user who runs the logic
A Field Service role of a user | Active service resource with resource type Technician or Dispatcher * | Only users set up as service resources
Organizational membership | A maintained field on the user, filled from HR or the ERP | Needs an owner who keeps it current
Where a record should go | Queue, skills, territory or an explicit routing rule | Membership in a group alone describes access, not responsibility
note: Several questions can hide behind one profile check. Split them before you rebuild the logic.
```

In Field Service, the service resource is usually the right replacement. The [service resource object](https://developer.salesforce.com/docs/atlas.en-us.object_reference.meta/object_reference/sforce_api_objects_serviceresource.htm) links a user to a resource type such as Technician or Dispatcher and has an active flag, and scheduling works with these records anyway. A flow that asks whether the owner has an active service resource of type Technician does not depend on profile names. It does not cover owners that are queues, users who are not set up as service resources, or the question whether someone may run a process; custom permissions, maintained fields or routing rules answer those.

```vertiefung For developers
title: Classifying the search results
- Test first: profile names read through a relationship to another user (Owner.Profile.Name, CreatedBy.Profile.Name, LastModifiedBy.Profile.Name), profile names in WHERE clauses on User, and queries that expect profiles other than the running user's, including profile-owned permission sets.
- Technical debt, not acute: hard-coded profile IDs in code, custom metadata, custom settings or flow constants, and profile names as text in formulas. Profile filtering concerns names; hard-coded IDs make deployments between separate orgs fragile.
- Not affected: $Profile.Name, $User.ProfileId and UserInfo.getProfileId() for the running user.
- Elsewhere in the org: report filters and the configuration of managed packages. Outside the org: user mappings in middleware and ERP connectors. Inside managed package code: ask the vendor.
- Replacements: $Permission in flows, formulas and validation rules, FeatureManagement.checkPermission in Apex; for owner checks, ServiceResource by RelatedRecordId with IsActive and ResourceType.
- Test with System.runAs and a user on a business profile without any of the eight permissions, separately for relationship fields in SELECT and profile names in WHERE.
```

Worked example with assumed numbers: a machinery manufacturer runs Service Cloud and Field Service with a dealer portal. The metadata search finds twelve places. Four check the running user's own profile and get the lowest priority. Five flows route cases and work orders by the owner's profile, and two validation rules compare the creator's profile; these seven are critical and are tested first with a dispatcher and a dealer user. The twelfth is a managed package that assigns dealer users, which goes to the vendor as a written question. The team then works out what each check really asks. The five routing flows ask for the technician role and use the service resource from then on. The two validation rules ask for the creating channel and use a field on the work order that is set once at creation, dealer portal or internal.

## First step: test routing by owner profile with a dispatcher

List the processes in which routing, approval or validation depends on the profile of another user, such as the owner or creator. For each of them, log in to a full sandbox as a dispatcher, service agent or dealer user and run the process once, then compare queue, owner and status with the result for the admin. For the critical processes, also check production records created since your Winter '27 upgrade, for example cases in the default queue or approvals without the expected approver. Contain every difference first, then fix it, together with the other Winter '27 items in [testing release updates before enforcement](/en/blog/salesforce-release-updates-testing/). If you want a second opinion on that list, the [Salesforce architecture service page](/en/services/salesforce-architecture/) describes how I work.
