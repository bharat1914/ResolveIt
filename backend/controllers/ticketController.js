import mongoose from "mongoose";
import Ticket from "../models/Ticket.js";

const ticketFields = [
    "title",
    "description",
    "reportedBy",
    "email",
    "category",
    "priority",
    "status",
];

function pickTicketFields(body) {
    const fields = {};

    for (const field of ticketFields) {
        if (Object.hasOwn(body, field)) {
            fields[field] = body[field];
        }
    }

    return fields;
}

function isRequestObject(body) {
    return body !== null && typeof body === "object" && !Array.isArray(body);
}

function handleTicketError(res, error) {
    if (error instanceof mongoose.Error.ValidationError) {
        const details = {};

        for (const field of ticketFields) {
            if (Object.hasOwn(error.errors, field)) {
                details[field] = error.errors[field].kind === "required"
                    ? `${field} is required.`
                    : `${field} has an invalid value.`;
            }
        }

        return res.status(400).json({
            error: "One or more ticket fields are invalid.",
            details,
        });
    }

    if (error instanceof mongoose.Error.CastError) {
        return res.status(400).json({
            error: "One or more ticket fields are invalid.",
        });
    }

    return res.status(500).json({
        error: "An unexpected error occurred while processing the ticket request.",
    });
}

export async function createTicket(req, res) {
    try {
        if (!isRequestObject(req.body)) {
            return res.status(400).json({
                error: "The request body must be a JSON object.",
            });
        }

        const ticket = await Ticket.create(pickTicketFields(req.body));
        return res.status(201).json({ data: ticket });
    } catch (error) {
        return handleTicketError(res, error);
    }
}

export async function getAllTickets(req, res) {
    try {
        const tickets = await Ticket.find().sort({ createdAt: -1 });
        return res.status(200).json({ data: tickets });
    } catch (error) {
        return handleTicketError(res, error);
    }
}

export async function getTicketById(req, res) {
    try {
        const { id } = req.params;

        if (!mongoose.isObjectIdOrHexString(id)) {
            return res.status(400).json({ error: "Invalid ticket ID." });
        }

        const ticket = await Ticket.findById(id);

        if (!ticket) {
            return res.status(404).json({ error: "Ticket not found." });
        }

        return res.status(200).json({ data: ticket });
    } catch (error) {
        return handleTicketError(res, error);
    }
}

export async function updateTicket(req, res) {
    try {
        const { id } = req.params;

        if (!mongoose.isObjectIdOrHexString(id)) {
            return res.status(400).json({ error: "Invalid ticket ID." });
        }

        if (!isRequestObject(req.body)) {
            return res.status(400).json({
                error: "The request body must be a JSON object.",
            });
        }

        const fields = pickTicketFields(req.body);

        if (Object.keys(fields).length === 0) {
            return res.status(400).json({
                error: "Provide at least one ticket field to update.",
            });
        }

        const ticket = await Ticket.findByIdAndUpdate(
            id,
            { $set: fields },
            { runValidators: true, returnDocument: "after" }
        );

        if (!ticket) {
            return res.status(404).json({ error: "Ticket not found." });
        }

        return res.status(200).json({ data: ticket });
    } catch (error) {
        return handleTicketError(res, error);
    }
}

export async function deleteTicket(req, res) {
    try {
        const { id } = req.params;

        if (!mongoose.isObjectIdOrHexString(id)) {
            return res.status(400).json({ error: "Invalid ticket ID." });
        }

        const ticket = await Ticket.findByIdAndDelete(id);

        if (!ticket) {
            return res.status(404).json({ error: "Ticket not found." });
        }

        return res.status(200).json({ data: { id: ticket.id } });
    } catch (error) {
        return handleTicketError(res, error);
    }
}
