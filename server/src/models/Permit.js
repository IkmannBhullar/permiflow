// JS file for the permit model
//Will use Object oriented progamming to make a permit class

export class Permit {
    #permitNumber; //be the private fields for encapsualtion
    #type;
    #issuedDate;
    #expirationDate;
    #status;

    constructor({ permitNumber, type, issuedDate, expirationDate, status }) { 
        
        // will store values in field so that we can use them later in the method 
        this.#permitNumber = permitNumber;
        this.#type = type;
        this.#issuedDate = issuedDate;
        this.#expirationDate = expirationDate;
        this.#status = status;
    }

    //getter method -  will be readonly
    getPermitNumber() { 
        return this.#permitNumber;
    }

    getType() {
        return this.#type;
    }

    getStatus() {
        return this.#status;
    }

    getIssuedDate() {
        return this.#issuedDate;
    }

    getExpirationDate() {
        return this.#expirationDate;
    }

    //The business logic method - calculate the days left till expiration
    getDaysRemaining() {
        const today = new Date();
        const exp = new Date(this.#expirationDate);
        const ms = exp - today; //difference in milliseconds
        return Math.ceil(ms / (1000 * 60 * 60 * 24)); //convert -> days
    }

    getChecklist() { //polymorphic method, the subclass will override this
        return ["Review General Compliance", "Re-confirm permit posted onsite"];
    }
}

// A subclass for buidling permits - uses inheritance and polymorphism
export class BuildingPermit extends Permit {
    getChecklist() {
        return [
            "Check if foundation inspection has passed",
            "Double check if framing inspection is scheduled",
            "Verify if structural plans are approved"
        ];
    }
}

// Subclass iwll be used ofr Electrical permits
export class ElectricalPermit extends Permit {
    getChecklist() {
        return [
            "Verify if rough-in electrical inspection is scheduled",
            "Ensure label on panel meets the code",
            "Confirm GFCI/AFCI requirements are met"
        ];
    }}

    // Subclass for Plumbing permits
export class PlumbingPermit extends Permit {
    getChecklist() {
        return [
            "Ensure the rough plumbing inspection is scheduled",
            "Ensure the pressure test has passed and completed (if applicable)",
            "Confirm backflow device installed is compliant with code"
        ]; 
    }}