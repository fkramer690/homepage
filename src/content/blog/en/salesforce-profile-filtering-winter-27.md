---
title: "Salesforce profile filtering breaks profile-based logic"
metaTitle: "Salesforce Profile Filtering: What Broke in Winter '27"
description: "Since Winter '27, Salesforce profile filtering hides other users' profile names. Which flows, rules and routing logic fail silently, and what replaces them."
pubDate: 2026-12-07
lang: en
slug: salesforce-profile-filtering-winter-27
translationKey: salesforce-profile-filtering
topic: security
categories: [architecture, field-service]
tags: [Profile Filtering, Permissions, Winter '27, Release Updates, Flows, Field Service]
takeaways:
  - "Logic that reads its own user's profile name keeps working. Logic that reads the profile of an owner, creator or approver is at risk."
  - "Admins hold a permission that bypasses the filter, so an admin test passes while the dispatcher or dealer user gets an empty value."
  - "Eight permissions show all profile names. Granting View All Profiles widely only hides the design flaw that profile filtering exposes."
  - "Whether a user is a technician belongs in the service resource record or a permission, never in the name of a profile."
faq:
  - q: "What is Salesforce profile filtering?"
    a: "Profile filtering is a security setting that lets users see only their own profile name. Users who hold View All Profiles or one of seven other administrative permissions still see every profile name. Salesforce made it available in Summer '26 and enforced it with Winter '27."
  - q: "Which permissions bypass profile filtering?"
    a: "View All Profiles, Customize Application, Manage Users, Manage Profiles and Permission Sets, Create and Set Up Experiences, Manage Customer Users, Manage External Users and Delegated External User Administrator. A user with any one of them sees all profile names."
  - q: "Does profile filtering affect $Profile.Name in validation rules?"
    a: "Not when the rule checks the running user's own profile, because every user can still see their own profile name. Rules that compare the profile of the record owner or another user are the ones to test."
  - q: "Can I turn profile filtering off?"
    a: "Salesforce Help describes the Profile Filtering setting under User Management Settings as on by default and possible to disable, which makes all profile names visible to everyone again. I would not do that: it restores the old exposure and leaves the profile-based logic in place."
draft: false
---

Since Winter '27 reached production orgs in September and October 2026, Salesforce profile filtering is enforced: users see only their own profile name unless they hold View All Profiles or one of seven other administrative permissions. Flows that route cases by the owner's profile, validation rules that compare the creator's profile and Apex that selects users by profile name now get empty values for ordinary users, usually without an error. Admin tests still pass, because admins hold a bypass permission. Search your metadata for profile names read from other users and replace them with permissions or user data.

## What changed for profile names with Winter '27?

Profile filtering limits who can see profile names in an org. The [release note on profile filtering](https://help.salesforce.com/s/articleView?id=release-notes.rn_permissions_profile_filtering_enforced.htm&language=en_US&type=5) says it was available from Summer '26 and is enforced in Winter '27, in Lightning Experience and Salesforce Classic. The production upgrades for Winter '27 ran on several weekends per instance, starting in early September, as the [Salesforce admin blog's release countdown](https://admin.salesforce.com/blog/2026/admin-winter-27-release-countdown) shows. By mid-October 2026 every production org had the change.

The [Salesforce Help page on profile filtering](https://help.salesforce.com/s/articleView?id=users_profiles_filtering.htm&language=en_US&type=5) lists the permissions that still show every profile name:

```tabelle
title: Permissions that show all profile names
columns: Permission | Area | Who usually holds it
View All Profiles | Profiles | Nobody by default; meant for named roles that need it *
Customize Application | Setup | Admins, often the partner's developers too
Manage Users | Users | Admins and user administration
Manage Profiles and Permission Sets | Profiles | Admins
Create and Set Up Experiences | Portals | Portal administrators
Manage Customer Users | Portals | Delegated administrators for customer portals
Manage External Users | Portals | Delegated administrators for partner portals
Delegated External User Administrator | Portals | Dealer or partner users who manage their own team
note: Source: Salesforce Help, Limit Profile Details to Required Users. A user with any one of these permissions sees all profile names.
```

The same Help page names a few places where profile names stay visible, for example the Setup Audit Trail for users with View Setup and Configuration, and the wizard steps that assign tabs and record types to profiles. One restriction is easy to miss: with profile filtering on, users cannot create or edit login flows unless they hold View All Profiles.

## Which logic reads another user's profile name?

Reading your own profile is safe. A validation rule that lets only the internal sales team change a price, and checks the running user's profile for that, still sees the name. The risk lies in logic that looks at a different user: the owner of a case, the creator of a work order, the approver of a discount, or a list of users. In the service and sales orgs of manufacturers, five places are worth checking:

```tabelle
title: Where profile filtering changes the result
columns: Logic | Typical example | What ordinary users get
Flow decision on the owner's profile | Case goes to the technician queue when the owner's profile is "Service Technician" | Empty value, the decision takes the default path *
Validation rule on another user | Dealers may only close work orders that internal service created | The comparison is false, the record saves *
Formula field | Shows the owner's profile name on the case | Blank for anyone except the owner and admins
Apex query by profile name | Selects all dispatchers to notify them | Fewer or no rows, depending on the running mode
Managed package | Routes by profile name in its own logic | Ask the vendor; you cannot read the code
note: Behaviour per context comes from tests reported by tool vendors; Salesforce describes only what users can see. Test each case with the user it runs under.
```

The maintainers of the open source tool Jetstream described the effect in a [pull request on GitHub](https://github.com/jetstreamapp/jetstream/pull/2173): without View All Profiles, its queries returned records whose profile was empty for every profile except the user's own. No error, just missing data. In a flow, that means the decision falls through to the default outcome, and a case that should have gone to the field service queue ends up with the general service team.

## Why an admin test does not find the problem

The admin who tests the release update holds Customize Application or Manage Users, so the filter does not apply to them. The case lands in the right queue, the validation rule fires, and the test is green. The dispatcher, the service agent or the dealer in the partner portal holds none of the eight permissions, and they are the ones whose records go wrong.

```hinweis achtung
Test with the identities that run the logic in daily work: a dispatcher, a technician in the Field Service mobile app, a service agent and a dealer user in the portal. Check the result on the record, not only whether it saves. A silent wrong path is the typical failure.
```

Integration users need the same look. An integration user on a minimum-access profile holds none of the bypass permissions. If your middleware or ERP connector maps Salesforce users by profile name, for example to decide which users are created as technicians in the ERP, ask the vendor or your integration team how the mapping behaves since Winter '27.

Apex adds one more variable. From API version 67.0, Apex runs in user mode by default, as I describe in [API 67.0: why Apex in user mode sees less](/en/blog/api-67-apex-user-mode-fewer-records/). Salesforce does not document how profile filtering interacts with system mode and user mode, so only a test with the real running user shows whether a class is affected.

## Replace profile names with permissions and data

A profile name was never a good switch for business logic. Profiles get renamed, cloned per country or merged when you move rights into permission sets, as I recommend in the article on the [Salesforce permission concept with permission sets](/en/blog/salesforce-permission-concept-permission-sets/). Profile filtering only makes the weakness visible. What replaces the profile name depends on the question the logic asks:

```tabelle
title: What to ask instead of the profile name
columns: Question in the logic | Replacement | Works for
May the running user do this? | Custom permission in a permission set, checked in flows and rules * | Running user only
Is the owner a technician or dispatcher? | Active service resource with resource type Technician or Dispatcher * | Any user
Which team handles the record? | Queue or public group membership, or a field on the record | Any user
Does the user belong to a region or business unit? | A maintained field on the user, filled from HR or the ERP | Any user
note: A custom permission only answers for the user who runs the logic. For the owner or creator, use data that every user can read.
```

The second row matters most in Field Service. Whether someone is a technician is already recorded in Salesforce: the [service resource object](https://developer.salesforce.com/docs/atlas.en-us.object_reference.meta/object_reference/sforce_api_objects_serviceresource.htm) links a user to a resource type such as Technician or Dispatcher and has an active flag. Scheduling and dispatching run on these records anyway. A flow that asks "does the owner have an active service resource of type Technician?" keeps working after the next profile cleanup.

View All Profiles has its place: for the people who maintain login flows and for user administrators without full admin rights. Handing it to every dispatcher so the old flows work again restores what Salesforce just closed and leaves the logic tied to profile names.

```vertiefung For developers
title: Finding cross-user profile references and testing them
- Retrieve flows, validation rules, formula fields, Apex classes and triggers, approval processes and Lightning components, then search for Profile.Name, ProfileId and Profile.Id in relationship paths such as Owner.Profile.Name, CreatedBy.Profile.Name or LastModifiedBy.Profile.Name.
- References to $Profile.Name or UserInfo.getProfileId() concern the running user's own profile and stay readable. Keep them in mind for the next profile cleanup anyway.
- Replace running-user checks with a custom permission: $Permission.Your_Permission in flows, formulas and validation rules, FeatureManagement.checkPermission in Apex.
- For owner-based logic, query ServiceResource by RelatedRecordId with IsActive = true and ResourceType = 'T' or 'D', or group membership, instead of the owner's profile.
- Test in a sandbox with System.runAs and a user on a business profile without any of the eight bypass permissions. Guard Apex against empty query results before reading the first row.
```

## Worked example: a service org with twelve findings

Worked example with assumed numbers: a machinery manufacturer runs Service Cloud and Field Service for 300 internal users and a dealer portal. A metadata search for cross-user profile references returns twelve hits. Four are the running user's own profile and stay as they are. Five flows route cases and work orders by the owner's profile; they switch to the service resource and its type, which the dispatchers maintain anyway. Two validation rules compare the creator's profile; they move to a custom field on the work order that records the creating channel, dealer portal or internal. The last hit is a managed package that assigns dealer users by profile name. The vendor confirms the issue and ships a fix, and until then the portal administrator handles new dealer users by hand.

The test after the changes runs with four users: a dispatcher, a technician, a service agent and a dealer. Each one creates the record they create in daily work, and the team checks the queue and owner on the result.

## First step: search for Profile.Name in flows and validation rules

Retrieve the metadata of your production org, or ask your partner for it, and search flows, validation rules, formula fields and Apex for profile names read through a relationship such as Owner, CreatedBy or an approver. Note for each hit which business process uses it and which user runs it. Then log in to a full sandbox as a dispatcher or dealer user and walk through the process once. Every hit that gives a different result than for the admin goes on the list for the next release, together with the Winter '27 items in [testing release updates before enforcement](/en/blog/salesforce-release-updates-testing/). If you want a second opinion on that list, the [Salesforce architecture service page](/en/services/salesforce-architecture/) describes how I work.
