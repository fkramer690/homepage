---
title: "Work order line items: when do you need them?"
metaTitle: "Salesforce work order line items: when to use them"
description: "When a Field Service work order needs line items, which data belongs on the work order, line item and service appointment, and where work plans fit in."
pubDate: 2026-12-08
lang: en
slug: field-service-work-order-line-items-work-plans
translationKey: field-service-work-order-line-items-work-plans
topic: field-service
categories: [field-service, architecture]
tags: [field service, work order, work order line item, service appointment, work plan, manufacturing]
takeaways:
  - "A break-fix call for one machine, priced in the ERP rather than in Field Service, usually fits on one work order with a work type."
  - "Line items pay off when parts of a job need their own asset, status, price, work type or appointment."
  - "The service appointment holds what belongs to one visit. Whatever describes the job belongs on the work order or line item."
  - "Work plans describe how a job is done, step by step. They hang on the work order or line item and do not replace line items."
  - "Status and duration are not totaled from line items, and the asset is not passed down, so decide early what has to stay in sync."
faq:
  - q: "What is the difference between a work order and a work order line item?"
    a: "The work order describes the whole job for a customer. A work order line item is a child record for a part of that job, such as one asset or one priced task, with its own status, work type, price and, if needed, its own service appointment."
  - q: "Does the work order status change when all line items are completed?"
    a: "No. Salesforce keeps the statuses of work orders, line items and service appointments independent and does not close the work order automatically. If you need that behavior, build it explicitly, usually with a record-triggered flow."
  - q: "What are work plans in Salesforce Field Service?"
    a: "Work plans are checklists of prescribed steps that guide technicians through a job. Selection rules add them automatically to a work order or line item, and a step can launch a flow or a quick action in the mobile app."
  - q: "Should the problem description go on the work order or the service appointment?"
    a: "On the work order. A job can need several visits, and every visit is its own service appointment. Information that describes the job would otherwise be split across appointments or copied by hand."
draft: false
---

A Salesforce Field Service work order without line items is enough as long as the job covers one asset and one kind of work and nothing has to be priced in Field Service. Work order line items pay off when parts of the job need their own asset, status, price, work type or appointment. The service appointment holds what belongs to one visit: time window, technician, status and actual times. Work plans answer a different question: they list the steps of the work and hang on the work order or on a line item. Line items structure what is done and priced, and work plans guide the technician through it.

## Each record answers its own question

The [Field Service core data model](https://developer.salesforce.com/docs/service/field-service-dev/guide/fsl-dev-soap-core.html) describes line items as child records that "divide the work further for billing purposes or to track subtasks". The basic chain from the customer call to the visit is explained in [Field Service work orders: from case to technician](/en/blog/field-service-case-to-work-order/). This article goes one level deeper and asks what belongs on which record.

| Record | Question it answers | Example at a machine builder |
|---|---|---|
| Work order | What is to be done, for which customer and under which contract? | Annual maintenance at plant X |
| Work order line item | Which part of the job, which asset, which priced unit? | Maintenance of filling machine 2 |
| Service appointment | When, where and by whom is one visit carried out, and how did it go? | Tuesday 7:00 to 12:00, technician Y |
| Work plan | In which steps is the work done? | Lockout, inspect seals, test run |
| Work step | What does the technician do now? | Record the torque in a form |

I use a simple rule of thumb when a field is disputed: if the information is still true after the visit is moved to another day or another technician, it describes the job and does not belong on the service appointment. It is a design heuristic, not a platform rule.

## A simple break-fix call fits on one work order

A break-fix call for one machine fits on one work order. Duration, skills and the work type sit on the work order, and a work type with Auto-Create Service Appointment switched on creates the appointment. If the technician has to come back with the same scope, the work order simply gets a second appointment. Line items become relevant when the call involves several machines, a second specialist who is scheduled separately, or a price that Field Service itself should hold. A work order has no price of its own: its price fields total its line items, so a priced service needs at least one line item.

Every line item comes with decisions that are easy to underestimate. According to the [WorkOrder object reference](https://developer.salesforce.com/docs/platform/object-reference/references/standard-objects/object-workorder.html), a status change on the work order "does not affect the status of its work order line items or associated service appointments", and the durations of work order and line items are independent. A line item inherits the address of its work order but not its asset, says the [line item field help](https://help.salesforce.com/s/articleView?id=service.fs_work_order_line_item_fields.htm&language=en_US&type=5), and it takes skills and required products from its own work type, not from the work order. Only prices are totaled. Whether the work order closes with its last line item is a rule you build yourself.

## When do work order line items pay off?

These five criteria speak for line items. If one applies, consider line items, but it is not an automatic yes: a separate work order or a child work order can be the better structure.

```tabelle
title: When work order line items pay off
columns: Criterion | What the line item adds | Typical case
Several assets in one visit | One record per asset with its own status and result * | Maintenance of three machines at one plant
Separate pricing | Price book entry, quantity, discount and subtotal per item | Inspection at a flat rate, repair priced separately
Different skills | Own work type and, if needed, own service appointment * | Mechanical work plus an electrician for the control cabinet
Result per part | Status Cannot Complete for one item while the others are done | Spare part for machine 2 is missing
Recall or campaign | Link to the product service campaign item per asset | Retrofit of a safety switch on 40 machines
note: Line items structure the job. Whether the invoice has one or four lines is decided in the ERP or billing process.
```

Planned maintenance is the most common reason. When a maintenance plan covers several assets, the [maintenance plan help](https://help.salesforce.com/s/articleView?id=sf.fs_create_maintenance.htm&language=en_US&type=5) offers two generation methods: one work order for each asset, or one work order line item for each asset under a parent work order. With line items, a second setting decides whether there is one service appointment for the parent work order or one for each line item. For a customer with many machines at one site, I prefer line items: one visit, one work order, one line per machine. Recalls follow the same logic, as described in [Product recalls in Salesforce: service campaigns](/en/blog/product-recalls-service-campaigns/).

Line items are not the only way to split a job. The [work order guidelines](https://help.salesforce.com/s/articleView?id=sf.fs_work_order_guidelines.htm&language=en_US&type=5) describe child work orders as "standalone records that can be scheduled, given statuses, and assigned", for example after a cancellation. I draw the line like this: a line item is part of the same job and the same commercial context. A child work order is a follow-up or partial job with its own lifecycle, such as a second visit with a different crew weeks later.

Skills deserve a closer look. The Match Skills work rule evaluates the skill requirements on the parent of the service appointment, that is the work order or the line item. A work order does not combine the skills of its line items. If the electrician's task should be scheduled separately, it needs its own appointment on its line item. If one technician does everything in one visit from an appointment on the work order, the work order itself has to carry all required skills.

## Which information belongs on the work order, line item and service appointment?

The service appointment inherits several values from its parent. The [ServiceAppointment object reference](https://developer.salesforce.com/docs/platform/object-reference/references/standard-objects/object-serviceappointment.html) lists the address, the account, the service territory, the duration and the work type, as long as the parent is a work order or a line item. The same page states that the parent record "can't be updated after the service appointment is created". Line items and new appointments can still be added later, but moving existing scope to another level means canceling the appointment and creating a new one. Deciding the level for each kind of job before go-live saves rework.

```tabelle
title: Where the most important data belongs
columns: Data | Work order | Line item | Service appointment
Customer, contract, entitlement, case | Leads * | Through the work order | Inherits the account
Problem and priority | Leads * | Detail per part | Short note for the visit
Asset | Main asset of the job | Asset per item * | No
Work type, duration, skills | If the job has no line items | If the job has line items | Inherits and schedules with it
Time window, technician, actual times | No | No | Leads *
Priced service | Totals of the line items | Price book entry, quantity, price * | No
Parts consumed | Possible | Per asset * | No
Findings and measured values | Summary | Context per asset * | No
mark: leads
note: The appointment carries what belongs to one visit. The description of the job stays on the work order and line items.
```

Response times need a separate explanation. Entitlements and milestones on the work order measure the commitment, while earliest start and due date on the appointment are scheduling constraints. Salesforce does not copy one into the other; the hotline or a flow sets the due date from the entitlement. Parts consumed are records of their own on the work order or line item, and whether they appear on the invoice is decided in the ERP or billing process.

Two mistakes come up again and again. The first is a problem description typed into the service appointment because the technician opens the appointment in the mobile app. If the job needs a second visit, the second appointment knows nothing about it. The second mistake is findings stored on the appointment. When the customer asks a year later what was measured on machine 2, the answer should be linked to the line item for that asset. A [Data Capture form](/en/blog/field-service-data-capture-inspection-forms/) stores its answers in its own records and can be tied to a work order, a line item or an appointment; the line item is the better anchor when the result belongs to one machine.

## Work plans describe how the work is done

Salesforce describes [work plans](https://help.salesforce.com/s/articleView?id=sf.fs_work_plans_intro.htm&language=en_US&type=5) as "a set of prescribed steps that guide front-line and back-office workers on how to complete a work order". A step can be a plain instruction, a quick action or a mobile flow. Selection rules choose the right plan template based on standard fields such as work type, asset, location or service contract, and they add a point-in-time copy of the plan and its steps to the work order or line item when the record is created.

```schritte
Write step templates | Process owner
  One template per reusable task, optionally with a flow.
Combine plan templates | Process owner
  Order the steps for each kind of job or asset type.
Define selection rules | Admin
  Work type, asset, location or service contract pick the template.
Generate plans | Automatic
  On creation, plans and steps are copied onto the record.
Complete in the app | Technician
  Completing a step starts its flow or quick action.
```

In the [Field Service mobile app](https://help.salesforce.com/s/articleView?id=service.mfs_work_plans_complete_with_mobile.htm&language=en_US&type=5), plans on the work order appear first, and plans on line items are grouped by line item below them. The two features complement each other: the line item says which machine, the work plan on it says how that machine is serviced. A technician can mark a step as Not Applicable.

A work plan does not replace a line item, and not every separate unit is a line item either. Parts are recorded as products consumed on the work order or line item, and working time belongs in time sheets. A line item makes sense when an identifiable part of the job needs its own scope, asset, status, work type, price or appointment. If a step only describes the order of work for the technician, it is a work step.

```hinweis achtung
Work plans can fail to generate without an error message. The [work plan settings page](https://help.salesforce.com/s/articleView?id=fs_work_plans_customize_settings.htm&type=5&language=en_US) names two cases: a validation rule or lookup filter that blocks a work step, and automation that sets a queue as the owner while the work order is created. Test both with your own automation before go-live.
```

Because a plan is a copy, a later change to a template does not update plans that already exist on open work orders. Plan template changes therefore need a cut-off date.

## Worked example: break-fix and annual maintenance

All details are assumptions. A manufacturer of filling lines runs two kinds of jobs.

**Break-fix.** A customer reports that filling machine 2 stops with an error. The hotline creates a work order with the work type "Breakdown repair, filling machine" and no line items. The work type sets three hours and the skill "Filling technology", and because Auto-Create Service Appointment is switched on, it creates the appointment. A selection rule on the work type adds a work plan with four steps: lockout, fault analysis, repair, and a test run with a form. The price is calculated in the ERP from the time sheet and the parts consumed. If the technician finds a second defect that needs a different specialist, a line item with its own work type and its own appointment follows.

**Annual maintenance.** The same customer has three filling machines and a palletizer at one plant. The maintenance plan generates one work order line item per asset, and each line item gets the work type of its machine type with duration and skills. A selection rule on the asset adds the matching maintenance procedure as a work plan. Because the palletizer needs an electrician, I would choose one service appointment per line item: the scheduling engine places the three filling machine appointments with the same technician back to back and the palletizer appointment with the electrician. One appointment for the parent would need the combined duration and skills on the parent and a flow for the palletizer. Findings and parts consumed are recorded per line item.

```vertiefung For developers
title: Object and field names behind the example
- WorkOrder.Subtotal, TotalPrice and LineItemCount total the line items. Duration and Status do not; the object reference suggests a custom roll-up summary field for the duration.
- ServiceAppointment.ParentRecordId accepts a work order or a line item (and other objects such as account or asset) and cannot be changed after creation.
- The [work plan actions](https://developer.salesforce.com/docs/atlas.en-us.api_action.meta/api_action/actions_obj_workplan.htm) generateWorkPlans, addWorkPlans and deleteWorkPlans take a work order or line item ID. deleteWorkPlans removes all plans and their steps on that record, so use it only before work has started.
```

The design decisions are made once per kind of job, not per call. How deep the asset structure below each machine should go is covered in [Field Service asset hierarchy: how deep for a machine?](/en/blog/field-service-asset-hierarchy-machines/).

## First step: decide structure and guidance for your ten most common jobs

Take your ten most common kinds of jobs and make two separate decisions for each. First, the structure: one work order, line items, or child work orders, with the criterion from the line item table as the reason. Second, the guidance: whether the job gets a work plan, and on which level. Then note for every field the technician fills in which record should hold it. That one page decides the data model before the first service appointment is created, and it is the basis for the [Salesforce architecture](/en/services/salesforce-architecture/) of the whole service process.
