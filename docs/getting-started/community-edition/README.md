---
description: Suited for DIY people, developers and enthusiasts
---

# Community Edition

<p className="page-description">Suited for DIY people, developers and enthusiasts</p>

## Dashboard

Check the overall performance of the system, and get insights about the devices as their type, total quantity and status.

<figure>

![Overview Section](/img/assets/image-3-1-1-1.png)

<figcaption>Overview Section</figcaption>
</figure>

## Devices

Table list with all the devices connected to Oktopus, independent of the protocol used for management, all of them will appear in this list, with options to filter for specific devices characteristics, and remove or add table fields to view.

<figure>

![Devices Section](/img/assets/image-8-1.png)

<figcaption>Devices Section</figcaption>
</figure>

### Parameters Discovery

Access the device you wish and discover the data model dinamically.

<figure>

![Data Model Discovery](/img/assets/image-21.png)

<figcaption>Data Model Discovery</figcaption>
</figure>

### Custom Messages

Send custom USP or CWMP native packets, It is possible to create and save messages templates to be used later, according to each protocol specification.

<figure>

![Message Template Saved](/img/assets/image-3-1.png)

<figcaption>Message Template Saved</figcaption>
</figure>

<figure>

![Create Message Template](/img/assets/image-1-1-1.png)

<figcaption>Create Message Template</figcaption>
</figure>

### Credentials

This section defines credentials to be used by the devices to connect to Oktopus Controller, those credentials are going to be attached to the ACS, MQTT, STOMP and Websockets instances that will now check if the device has the correct keys.

For this to work you need to enable this feature through environment variables in each server/broker protocol you want to have authentication enabled.&#x20;

<figure>

![Credentials Section](/img/assets/image-12.png)

<figcaption>Credentials Section</figcaption>
</figure>

## Users

There are two levels of users availables in the Community Edition:

* _Admin_: Have access to the whole software platform, including the rights to remove/add users and devices credentials.
* _User_: Can access devices and configure the same, view users, dashboard information and credentials, but is not allowed to remove/add other users and devices credentials.

<figure>

![Users Management Page](/img/assets/image-14.png)

<figcaption>Users Management Page</figcaption>
</figure>
